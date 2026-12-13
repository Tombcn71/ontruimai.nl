import type { Lead } from "@/lib/db";

/** Hoe lang een offerte geldig is, gerekend vanaf de aanvraag. */
export const OFFERTE_GELDIG_DAGEN = 30;

/** Kort, leesbaar referentienummer op de offerte (bijv. "A1B2C3D4"). */
export function offerteReferentie(lead: Pick<Lead, "id">): string {
  return lead.id.replace(/-/g, "").slice(0, 8).toUpperCase();
}

export function offerteGeldigTot(lead: Pick<Lead, "createdAt">): Date {
  const d = new Date(lead.createdAt);
  d.setDate(d.getDate() + OFFERTE_GELDIG_DAGEN);
  return d;
}

export type OfferteRegel = { name: string; quantity: number; room?: string };

/** Inboedel samengevoegd per naam (+ kamer), grootste aantallen eerst. */
export function offerteInboedel(lead: Pick<Lead, "inventory">): OfferteRegel[] {
  const map = new Map<string, OfferteRegel>();
  for (const it of lead.inventory ?? []) {
    if (!it?.name || !(it.quantity > 0)) continue;
    const key = `${it.room ?? ""}|${it.name}`;
    const bestaand = map.get(key);
    if (bestaand) bestaand.quantity += it.quantity;
    else map.set(key, { name: it.name, quantity: it.quantity, room: it.room });
  }
  return [...map.values()];
}

/** Bestandsnaam van de pdf, bijv. "Offerte-A1B2C3D4.pdf". */
export function offerteBestandsnaam(lead: Pick<Lead, "id">): string {
  return `Offerte-${offerteReferentie(lead)}.pdf`;
}
