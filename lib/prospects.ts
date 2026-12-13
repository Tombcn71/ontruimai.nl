import { and, asc, desc, eq, isNull, sql } from "drizzle-orm";
import { db, prospects, type NewProspect, type Prospect } from "@/lib/db";
import { searchMovers } from "@/lib/places";
import { scanWebsites } from "@/lib/website-email";
import { slugify } from "@/lib/slug";

/** Fases bij het werven van ontruimers, in volgorde. */
export const STAGES = [
  { key: "nieuw", label: "Nieuw" },
  { key: "gebeld", label: "Benaderd" },
  { key: "demo_gestuurd", label: "Demo gestuurd" },
  { key: "demo_gedaan", label: "Gekeken" },
  { key: "gesprek", label: "Gesprek" },
  { key: "klant", label: "Klant" },
  { key: "afgevallen", label: "Afgevallen" },
] as const;

export type StageKey = (typeof STAGES)[number]["key"];

export function isStage(value: unknown): value is StageKey {
  return STAGES.some((s) => s.key === value);
}

export function stageLabel(key: string): string {
  return STAGES.find((s) => s.key === key)?.label ?? key;
}

/** Zoektermen per stad. */
export const ZOEKTERMEN = ["ontruimingsbedrijf", "woningontruiming", "huisontruiming"];

async function uniqueSlug(name: string): Promise<string> {
  const base = slugify(name, "ontruimer");
  const taken = await db
    .select({ slug: prospects.slug })
    .from(prospects)
    .where(sql`${prospects.slug} = ${base} or ${prospects.slug} like ${base + "-%"}`);
  const set = new Set(taken.map((t) => t.slug));
  if (!set.has(base)) return base;
  for (let i = 2; ; i++) if (!set.has(`${base}-${i}`)) return `${base}-${i}`;
}

export type NewRow = Pick<NewProspect, "companyName" | "contactName" | "city" | "notes" | "whatsapp" | "email">;

/** Telefoonnummer zonder opmaak, om dubbelen te herkennen ("06-123 45678" = "0612345678"). */
const phoneKey = (p: string | null | undefined) => (p ?? "").replace(/\D/g, "").replace(/^31/, "0");
const nameKey = (n: string) => n.trim().toLowerCase().replace(/\s+/g, " ");

export async function createProspect(row: NewRow): Promise<Prospect> {
  const [p] = await db
    .insert(prospects)
    .values({ ...row, slug: await uniqueSlug(row.companyName) })
    .returning();
  return p;
}

export async function listProspects(): Promise<Prospect[]> {
  return db
    .select()
    .from(prospects)
    .orderBy(asc(prospects.nextActionOn), desc(prospects.updatedAt), asc(prospects.companyName));
}

export async function getProspect(id: string): Promise<Prospect | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [p] = await db.select().from(prospects).where(eq(prospects.id, id)).limit(1);
  return p ?? null;
}

export async function updateProspect(id: string, values: Partial<NewProspect>): Promise<void> {
  await db
    .update(prospects)
    .set({ ...values, updatedAt: new Date() })
    .where(eq(prospects.id, id));
}

export async function deleteProspect(id: string): Promise<void> {
  await db.delete(prospects).where(eq(prospects.id, id));
}

/**
 * Benaderd via WhatsApp of mail. "opening" = openingsbericht gestuurd (fase Benaderd),
 * "replied" = hij heeft geantwoord. Alleen de eerste keer telt. Het kanaal staat in
 * `whatsappVariant` ("whatsapp" of "mail") en het moment in `whatsappSentAt`.
 */
export async function markContacted(
  id: string,
  kind: "opening" | "replied",
  channel: "whatsapp" | "mail" = "whatsapp",
): Promise<void> {
  const now = new Date();
  if (kind === "opening") {
    await db
      .update(prospects)
      .set({ whatsappSentAt: now, whatsappVariant: channel, updatedAt: now })
      .where(and(eq(prospects.id, id), isNull(prospects.whatsappSentAt)));
    await db
      .update(prospects)
      .set({ stage: "gebeld" })
      .where(and(eq(prospects.id, id), eq(prospects.stage, "nieuw")));
    return;
  }
  await db
    .update(prospects)
    .set({ whatsappRepliedAt: now, updatedAt: now })
    .where(and(eq(prospects.id, id), isNull(prospects.whatsappRepliedAt)));
}

// --- Ontruimers ophalen via Google Places -----------------------------------

/** "06 12345678" of "+31 6 …" → "31612345678"; een vast nummer → null. */
function mobileNumber(phone: string | null | undefined): string | null {
  const d = phoneKey(phone);
  return /^06\d{8}$/.test(d) ? `31${d.slice(1)}` : null;
}

export type FetchResult = {
  added: number;
  withWhatsapp: number;
  mailOnly: number;
  skippedHasQuote: number;
  skippedNoContact: number;
};

/**
 * Haalt ontruimingsbedrijven op in één stad. Per bedrijf kijken we alleen naar de
 * homepage: WhatsApp-nummer en e-mailadres. Bedrijven die al een online offerte of
 * calculator hebben slaan we over (ons bericht zou dan niet kloppen), net als bedrijven
 * zonder WhatsApp én zonder e-mail. Zoektermen en websites gaan tegelijk, dus het is snel.
 */
export async function fetchNewProspects(city: string, count = 30): Promise<FetchResult> {
  const result: FetchResult = { added: 0, withWhatsapp: 0, mailOnly: 0, skippedHasQuote: 0, skippedNoContact: 0 };

  const existing = await db
    .select({ placeId: prospects.placeId, name: prospects.companyName, phone: prospects.phone, slug: prospects.slug })
    .from(prospects);
  const placeIds = new Set(existing.map((e) => e.placeId));
  const names = new Set(existing.map((e) => nameKey(e.name)));
  const phones = new Set(existing.map((e) => phoneKey(e.phone)).filter(Boolean));
  const slugs = new Set(existing.map((e) => e.slug));
  const toInsert: NewProspect[] = [];

  // 1. Alle zoektermen tegelijk (pagina 1), daarna alle tweede pagina's tegelijk.
  type Found = Awaited<ReturnType<typeof searchMovers>>;
  const first: Found[] = await Promise.all(ZOEKTERMEN.map((term) => searchMovers(term, city)));
  const second: Found[] = await Promise.all(
    first.map((f, i) => (f.nextPageToken ? searchMovers(ZOEKTERMEN[i], city, f.nextPageToken) : Promise.resolve({ places: [], nextPageToken: null }))),
  );

  // 2. Samenvoegen, dubbelen en al bekende bedrijven eruit.
  const seen = new Set<string>();
  const fresh = [...first, ...second]
    .flatMap((f) => f.places)
    .filter((p) => {
      if (seen.has(p.placeId)) return false;
      seen.add(p.placeId);
      return (
        !placeIds.has(p.placeId) && !names.has(nameKey(p.name)) && !(p.phone && phones.has(phoneKey(p.phone)))
      );
    });

  // 3. Alle homepages in één keer bekijken, veel tegelijk.
  const scans = await scanWebsites(fresh.map((p) => p.website), 25);

  for (const [i, p] of fresh.entries()) {
    if (toInsert.length >= count) break;
    const scan = scans[i];
    if (scan.calculator) {
      result.skippedHasQuote++;
      continue;
    }
    const mobile = mobileNumber(p.phone);
    const whatsapp = mobile ?? scan.whatsapp;
    const hasWhatsapp = !!whatsapp && /^\d{8,}$/.test(whatsapp);
    if (!hasWhatsapp && !scan.email) {
      result.skippedNoContact++;
      continue;
    }
    placeIds.add(p.placeId);
    names.add(nameKey(p.name));
    if (p.phone) phones.add(phoneKey(p.phone));
    const base = slugify(p.name, "ontruimer");
    let slug = base;
    for (let n = 2; slugs.has(slug); n++) slug = `${base}-${n}`;
    slugs.add(slug);
    toInsert.push({
      slug,
      companyName: p.name,
      phone: p.phone,
      whatsapp: hasWhatsapp ? whatsapp : null,
      email: scan.email,
      website: p.website,
      siteCheckedAt: new Date(),
      city: p.city ?? city,
      address: p.address,
      placeId: p.placeId,
      rating: p.rating,
      reviewCount: p.reviewCount,
    });
    if (hasWhatsapp) result.withWhatsapp++;
    else result.mailOnly++;
  }

  if (toInsert.length) await db.insert(prospects).values(toInsert);
  result.added = toInsert.length;
  return result;
}
