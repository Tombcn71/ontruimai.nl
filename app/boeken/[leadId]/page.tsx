import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check, Download, Phone } from "lucide-react";
import { getCompanyById } from "@/lib/companies";
import { bookingUrl, getLeadForBooking } from "@/lib/leads";
import { offerteGeldigTot, offerteInboedel, offerteReferentie } from "@/lib/offerte";
import { invoiceFromLead } from "@/lib/invoices";
import { InvoiceView, invoiceColor } from "@/app/dashboard/_invoice/invoice-view";
import { formatDate, formatDateTime, formatEuroCents } from "@/lib/format";
import { confirmBooking } from "./actions";
import { OfferteDelen } from "./offerte-delen";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Je offerte", robots: { index: false } };

/**
 * De offerte van de klant: hier komt hij direct na het aanvragen in de widget
 * (in de laag op de site van de ontruimer) en via de knop in de offertemail.
 * Bekijken, akkoord geven, pdf downloaden en delen. White-label.
 */
export default async function BookingPage({
  params,
  searchParams,
}: PageProps<"/boeken/[leadId]">) {
  const [{ leadId }, query] = await Promise.all([params, searchParams]);
  const { t } = query;
  const token = typeof t === "string" ? t : "";
  const lead = await getLeadForBooking(leadId, token);
  if (!lead) notFound();
  const company = await getCompanyById(lead.companyId);
  if (!company) notFound();

  // Marketplace-boeking: de klant ziet zijn boeking met de factuur om te downloaden.
  const invoice = invoiceFromLead(lead);
  if (invoice) {
    return (
      <div className="min-h-dvh bg-slate-50 px-4 py-10">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 text-center">
            <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <Check className="size-7" />
            </div>
            <h1 className="mt-4 text-2xl font-bold tracking-tight">Je verhuizing is geboekt</h1>
            <p className="mt-2 text-slate-600">
              Bij {company.name}
              {lead.moveDate ? ` op ${formatDate(lead.moveDate)}` : ""}. Je betaalt op de verhuisdag, als alles klaar is.
            </p>
            <a
              href={`/boeken/${lead.id}/factuur?t=${encodeURIComponent(token)}`}
              className="mt-5 inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold text-white shadow-md transition hover:brightness-95"
              style={{ background: invoiceColor(company.primaryColor) }}
            >
              <Download className="size-4" /> Download factuur
            </a>
          </div>
          <InvoiceView seller={company} invoice={invoice} forCustomer />
        </div>
      </div>
    );
  }

  const accepted = lead.acceptedAt !== null || lead.status === "gewonnen";
  const closed = lead.status === "verloren";
  const kleur = /^#[0-9a-fA-F]{6}$/.test(company.primaryColor) ? company.primaryColor : "#2563eb";
  const deelUrl = bookingUrl(lead) ?? "";
  const pdfUrl = `/boeken/${lead.id}/pdf?t=${encodeURIComponent(token)}`;
  const inboedel = offerteInboedel(lead);
  const volume = Number(lead.totalVolumeM3);

  return (
    <div className="min-h-dvh bg-slate-100 px-4 pt-6 pb-28 text-slate-900 sm:pt-10" style={{ "--accent": kleur } as React.CSSProperties}>
      <div className="mx-auto max-w-2xl space-y-4 lg:max-w-4xl">
        {/* Kop: bedrijf en offertegegevens */}
        <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
          <div className="h-1.5" style={{ background: kleur }} />
          <div className="flex flex-col gap-5 p-6 sm:flex-row sm:justify-between">
            <div>
              {company.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={company.logoUrl} alt={company.name} className="mb-2 h-10 w-auto" />
              ) : null}
              <p className="text-lg font-bold" style={{ color: kleur }}>{company.name}</p>
              {company.baseAddress && <p className="text-sm text-slate-500">{company.baseAddress}</p>}
              {company.phone && <p className="text-sm text-slate-500">{company.phone}</p>}
              <p className="text-sm text-slate-500">{company.email}</p>
            </div>
            <div className="sm:text-right">
              <h1 className="text-2xl font-bold tracking-tight">Offerte</h1>
              <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 text-sm text-slate-500 sm:justify-items-end">
                <dt>Referentie</dt><dd className="font-medium text-slate-700">{offerteReferentie(lead)}</dd>
                <dt>Datum</dt><dd className="font-medium text-slate-700">{formatDate(lead.createdAt)}</dd>
                <dt>Geldig tot</dt><dd className="font-medium text-slate-700">{formatDate(offerteGeldigTot(lead))}</dd>
              </dl>
            </div>
          </div>
          <div className="border-t border-slate-100 px-6 py-5 text-sm leading-relaxed text-slate-600">
            <p className="font-semibold text-slate-900">Beste {lead.customerName},</p>
            <p className="mt-2">
              Bedankt voor je aanvraag. Op basis van je foto&apos;s hebben we de inboedel herkend en een prijs berekend.
              Hieronder vind je je offerte. Je kunt hem downloaden en delen met je familie.
            </p>
          </div>
        </section>

        {/* Prijs */}
        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm font-semibold tracking-wide text-slate-500 uppercase">Ontruiming</p>
          <div className="mt-2 grid gap-1 text-sm text-slate-600">
            {lead.fromAddress && <p>{lead.fromAddress}</p>}
            <p>
              {volume > 0 ? `${volume.toLocaleString("nl-NL", { maximumFractionDigits: 1 })} m³ inboedel` : null}
              {volume > 0 && lead.moveDate ? " · " : null}
              {lead.moveDate ? `voorkeursdatum ${formatDate(lead.moveDate)}` : null}
            </p>
          </div>
          <ul className="mt-4 divide-y divide-slate-100 text-sm">
            {lead.priceBreakdown.map((l, i) => (
              <li key={i} className="flex justify-between gap-4 py-2">
                <span className="text-slate-600">{l.label}</span>
                <span className="shrink-0 tabular-nums">{formatEuroCents(l.amountCents)}</span>
              </li>
            ))}
            <li className="flex justify-between gap-4 py-2 text-slate-500">
              <span>Btw</span>
              <span className="tabular-nums">{formatEuroCents(lead.vatCents)}</span>
            </li>
          </ul>
          <div className="mt-1 flex items-baseline justify-between gap-4 border-t-2 border-slate-900 pt-3">
            <span className="font-bold">Prijsindicatie incl. btw</span>
            <span className="text-2xl font-bold tabular-nums" style={{ color: kleur }}>{formatEuroCents(lead.totalCents)}</span>
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Automatisch berekend op basis van je foto&apos;s. {company.name} bevestigt de definitieve prijs met je.
          </p>
        </section>

        {/* Inboedel */}
        {inboedel.length > 0 && (
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="font-bold">Herkende inboedel</h2>
            <ul className="mt-3 grid gap-x-6 text-sm sm:grid-cols-2">
              {inboedel.map((r, i) => (
                <li key={i} className="flex justify-between gap-3 border-b border-slate-100 py-1.5">
                  <span className="text-slate-600">
                    {r.name}
                    {r.room ? <span className="text-slate-400"> · {r.room}</span> : null}
                  </span>
                  <span className="tabular-nums">{r.quantity}×</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Akkoord */}
        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
          {closed ? (
            <>
              <h2 className="font-bold">Deze offerte is verlopen</h2>
              <p className="mt-1 text-sm text-slate-600">
                Neem contact op met {company.name} voor een nieuwe offerte{company.phone ? ` (${company.phone})` : ""}.
              </p>
            </>
          ) : accepted ? (
            <div className="flex gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <Check className="size-5" />
              </span>
              <div>
                <h2 className="font-bold">Akkoord ontvangen, bedankt!</h2>
                <p className="mt-1 text-sm text-slate-600">
                  {company.name} heeft je akkoord ontvangen{lead.acceptedAt ? ` (${formatDateTime(lead.acceptedAt)})` : ""} en
                  neemt contact met je op. Je offerte kun je hier altijd terugvinden of downloaden.
                </p>
              </div>
            </div>
          ) : (
            <>
              <h2 className="font-bold">Klopt het en wil je doorgaan?</h2>
              <p className="mt-1 text-sm text-slate-600">
                Geef akkoord, dan neemt {company.name} contact met je op om de details te bevestigen.
              </p>
              <form action={confirmBooking} className="mt-4">
                <input type="hidden" name="leadId" value={lead.id} />
                <input type="hidden" name="t" value={token} />
                <button
                  type="submit"
                  className="w-full rounded-full bg-(--accent) px-6 py-3.5 font-semibold text-white shadow-md transition hover:brightness-95"
                >
                  Akkoord geven
                </button>
              </form>
              {company.phone && (
                <a href={`tel:${company.phone}`} className="mt-3 flex items-center justify-center gap-2 text-sm text-slate-600 underline">
                  <Phone className="size-4" /> Liever eerst even bellen? {company.phone}
                </a>
              )}
            </>
          )}
          <a
            href={pdfUrl}
            className="mt-4 flex items-center justify-center gap-2 rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold transition hover:bg-slate-50"
          >
            <Download className="size-4" /> Download als pdf
          </a>
        </section>

        <p className="text-center text-xs text-slate-500">
          Vragen? <a href={`mailto:${company.email}`} className="underline">{company.email}</a>
        </p>
      </div>

      {deelUrl && <OfferteDelen url={deelUrl} bedrijf={company.name} kleur={kleur} />}
    </div>
  );
}
