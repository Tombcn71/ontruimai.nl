"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import {
  createProspect,
  deleteProspect,
  fetchNewProspects,
  getProspect,
  isStage,
  markContacted,
  updateProspect,
} from "@/lib/prospects";
import { sendOpeningMail } from "@/lib/prospect-mails";
import { PlacesConfigError } from "@/lib/places";

const text = (formData: FormData, key: string) => {
  const v = String(formData.get(key) ?? "").trim();
  return v || null;
};

/** WhatsApp-veld: "06 1234 5678" → "31612345678"; anders "ja" (chat op hun site) of leeg. */
function whatsappValue(v: string | null): string | null {
  if (!v) return null;
  const digits = v.replace(/\D/g, "");
  if (digits.length < 8) return "ja";
  return digits.startsWith("0") ? `31${digits.replace(/^0+/, "")}` : digits;
}

/** Eén bedrijf toevoegen en meteen openen. */
export async function createAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const companyName = text(formData, "companyName");
  if (!companyName) return;
  const p = await createProspect({
    companyName,
    contactName: text(formData, "contactName"),
    whatsapp: whatsappValue(text(formData, "whatsapp")),
    email: text(formData, "email"),
    city: text(formData, "city"),
    notes: text(formData, "notes"),
  });
  redirect(`/admin/prospects/${p.id}`);
}

export async function updateAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const stage = formData.get("stage");
  await updateProspect(id, {
    nextAction: formData.get("opvolgen") === "on" ? "opvolgen" : null,
    companyName: text(formData, "companyName") ?? undefined,
    contactName: text(formData, "contactName"),
    whatsapp: whatsappValue(text(formData, "whatsapp")),
    email: text(formData, "email"),
    city: text(formData, "city"),
    notes: text(formData, "notes"),
    ...(isStage(stage) ? { stage } : {}),
  });
  revalidatePath("/admin");
  revalidatePath(`/admin/prospects/${id}`);
}

export async function deleteAction(formData: FormData): Promise<void> {
  await requireAdmin();
  await deleteProspect(String(formData.get("id") ?? ""));
  revalidatePath("/admin");
  redirect("/admin");
}

export type FetchState = { status: "idle" | "success" | "error"; message?: string };

/** Ontruimers in een stad ophalen via Google Places. */
export async function fetchProspectsAction(_prev: FetchState, formData: FormData): Promise<FetchState> {
  await requireAdmin();
  const city = String(formData.get("city") ?? "").trim();
  if (!city) return { status: "error", message: "Vul een stad in." };
  try {
    const r = await fetchNewProspects(city);
    revalidatePath("/admin");
    if (r.added === 0) {
      return {
        status: "error",
        message: `Niets nieuws in ${city}. Overgeslagen: ${r.skippedHasQuote} met al een online offerte, ${r.skippedNoContact} zonder WhatsApp of mail.`,
      };
    }
    return {
      status: "success",
      message: `${r.added} nieuw in ${city}: ${r.withWhatsapp} met WhatsApp, ${r.mailOnly} alleen mail. Overgeslagen: ${r.skippedHasQuote} met al een online offerte, ${r.skippedNoContact} zonder contact.`,
    };
  } catch (err) {
    return {
      status: "error",
      message:
        err instanceof PlacesConfigError
          ? "Nog geen Google-sleutel: zet GOOGLE_PLACES_API_KEY in je env."
          : `Ophalen mislukt: ${err instanceof Error ? err.message : "onbekende fout"}`,
    };
  }
}

/** WhatsApp in het CRM: opening gestuurd of antwoord gekregen. */
export async function whatsappAction(id: string, kind: "opening" | "replied"): Promise<void> {
  await requireAdmin();
  await markContacted(id, kind, "whatsapp");
  revalidatePath("/admin");
  revalidatePath(`/admin/prospects/${id}`);
}

/** Eerste mail sturen aan een bedrijf zonder WhatsApp. */
export async function sendMailAction(id: string): Promise<{ ok: boolean; message: string }> {
  await requireAdmin();
  const p = await getProspect(id);
  if (!p) return { ok: false, message: "Bedrijf niet gevonden." };
  if (p.whatsappSentAt) return { ok: false, message: "Dit bedrijf is al benaderd." };
  const r = await sendOpeningMail(p);
  if (!r.ok) return { ok: false, message: r.error };
  await markContacted(id, "opening", "mail");
  revalidatePath("/admin");
  revalidatePath(`/admin/prospects/${id}`);
  return { ok: true, message: `Mail verstuurd naar ${p.email}.` };
}
