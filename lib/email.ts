import { appUrl } from "@/lib/app-url";
import { adminEmails } from "@/lib/admin";
import { mailer, sender } from "@/lib/mailer";
import type { Company, InventoryItem } from "@/lib/db/schema";
import { formatEuroCents, formatDate } from "@/lib/format";

/** Wat er nodig is voor de twee mails bij een nieuwe aanvraag. */
export type IndicationData = {
  company: Company;
  customer: { name: string; email: string; phone?: string | null };
  address?: string | null;
  moveDate?: string | null;
  inventory: InventoryItem[];
  totalVolumeM3: number;
  /** Berekende prijs incl. btw; de klant ziet het bereik eromheen. */
  totalCents: number;
  leadId: string;
  photoUrls?: string[];
  /** Extra antwoorden van de klant, voor in de mail aan het bedrijf. */
  details?: Record<string, string>;
};

/** Het bereik dat de klant ziet: ongeveer 10% onder en boven de berekende prijs, op tientjes afgerond. */
export function indicationRange(totalCents: number): { fromCents: number; toCents: number } {
  const rond = (c: number) => Math.round(c / 100 / 10) * 10 * 100;
  const fromCents = rond(totalCents * 0.9);
  return { fromCents, toCents: Math.max(rond(totalCents * 1.1), fromCents + 1000) };
}

const rangeText = (totalCents: number) => {
  const r = indicationRange(totalCents);
  return `${formatEuroCents(r.fromCents)} tot ${formatEuroCents(r.toCents)}`;
};

function esc(s: string): string {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string);
}

function m3(value: number): string {
  return Math.round(value).toLocaleString("nl-NL");
}

function layout(company: Company, inner: string, title = company.name): string {
  return `<div style="font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;max-width:600px;margin:0 auto;color:#0f172a">
    <div style="border-top:4px solid ${esc(company.primaryColor)};padding:24px 4px">
      <h2 style="margin:0 0 16px">${esc(title)}</h2>
      ${inner}
      <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0">
      <p style="font-size:12px;color:#64748b">
        ${esc(company.name)}${company.phone ? ` · ${esc(company.phone)}` : ""}${company.email ? ` · ${esc(company.email)}` : ""}
      </p>
    </div>
  </div>`;
}

function button(company: Company, href: string, label: string): string {
  return `<a href="${esc(href)}" style="display:inline-block;background:${esc(company.primaryColor)};color:#fff;text-decoration:none;font-weight:700;font-size:16px;padding:14px 24px;border-radius:999px">${esc(label)}</a>`;
}

function signature(company: Company): string {
  const text = company.emailSignature?.trim() || `Met vriendelijke groet,\n\n${company.name}`;
  return `<p style="font-size:14px;margin-top:24px">${esc(text).replace(/\n/g, "<br>")}</p>`;
}

function rows(items: [string, string][]): string {
  const tr = items
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:3px 16px 3px 0;color:#64748b;vertical-align:top;width:160px">${esc(k)}</td><td style="padding:3px 0">${v}</td></tr>`)
    .join("");
  return `<table style="font-size:14px;border-collapse:collapse;margin:12px 0">${tr}</table>`;
}

function photos(urls: string[] | undefined): string {
  if (!urls?.length) return "";
  const imgs = urls
    .map((u) => `<a href="${esc(u)}" target="_blank"><img src="${esc(u)}" alt="foto" style="width:120px;height:120px;object-fit:cover;border-radius:8px;margin:0 6px 6px 0"></a>`)
    .join("");
  return `<h3 style="font-size:16px">Foto's van de klant (${urls.length})</h3><div>${imgs}</div>`;
}

function customerEmail(d: IndicationData): string {
  const c = d.company;
  const contact = c.phone ? `Wil je direct iets bespreken? Bel ${esc(c.phone)} of antwoord op deze mail.` : "Vragen? Antwoord gewoon op deze mail.";
  return layout(
    c,
    `<h1 style="font-size:20px">Je prijsindicatie</h1>
     <p style="font-size:14px">Beste ${esc(d.customer.name)},</p>
     <p style="font-size:14px">Bedankt voor je aanvraag. Op basis van je foto's is de prijsindicatie voor de ontruiming:</p>
     <p style="font-size:26px;font-weight:700;margin:16px 0">${esc(rangeText(d.totalCents))}</p>
     <p style="font-size:13px;color:#64748b;margin:0">Inclusief btw, voor ongeveer ${m3(d.totalVolumeM3)} m³ inboedel.</p>
     <p style="font-size:14px;margin-top:20px">Dit is een indicatie en geen offerte. ${esc(c.name)} neemt contact met je op om het af te stemmen.</p>
     <p style="font-size:14px">${contact}</p>
     ${signature(c)}`,
  );
}

function companyEmail(d: IndicationData): string {
  const c = d.company;
  const tel = d.customer.phone?.replace(/[^\d+]/g, "");
  return layout(
    c,
    `<h1 style="font-size:20px">Nieuwe aanvraag</h1>
     ${tel ? `<p style="font-size:16px;font-weight:700;margin:16px 0 8px">Bel de klant om het af te stemmen.</p><p style="margin:0 0 20px">${button(c, `tel:${tel}`, `Bel ${d.customer.phone}`)}</p>` : ""}
     ${rows([
       ["Naam", esc(d.customer.name)],
       ["E-mail", `<a href="mailto:${esc(d.customer.email)}">${esc(d.customer.email)}</a>`],
       ["Telefoon", d.customer.phone ? esc(d.customer.phone) : ""],
       ["Adres", d.address ? esc(d.address) : ""],
       ["Gewenste datum", d.moveDate ? esc(formatDate(d.moveDate)) : ""],
     ])}
     <h3 style="font-size:16px">Prijsindicatie</h3>
     ${rows([
       ["De klant zag", `<strong>${esc(rangeText(d.totalCents))}</strong> incl. btw`],
       ["Berekend", esc(formatEuroCents(d.totalCents))],
       ["Inhoud", `ongeveer ${m3(d.totalVolumeM3)} m³`],
     ])}
     ${d.details ? rows(Object.entries(d.details).map(([k, v]) => [k, esc(v)] as [string, string])) : ""}
     ${photos(d.photoUrls)}
     <div style="margin:24px 0">${button(c, `${appUrl()}/dashboard/leads/${d.leadId}`, "Bekijk in je dashboard")}</div>`,
    "Nieuwe aanvraag",
  );
}

/**
 * Twee mails bij een nieuwe aanvraag: de prijsindicatie aan de klant en de aanvraag aan het bedrijf.
 * Gooit geen fout als e-mail niet is geconfigureerd (de aanvraag wordt dan toch opgeslagen).
 * `customerOnly`: alleen de klant (bijvoorbeeld als de proefperiode voorbij is).
 */
export async function sendIndicationEmails(
  d: IndicationData,
  opts: { customerOnly?: boolean } = {},
): Promise<{ sent: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.QUOTE_FROM_EMAIL;
  if (!apiKey || !from) return { sent: false, error: "RESEND_API_KEY of QUOTE_FROM_EMAIL ontbreekt" };

  const resend = mailer(apiKey);
  const mails = [
    resend.emails.send({
      from: `${d.company.name} <${from}>`,
      to: d.customer.email,
      replyTo: d.company.email,
      subject: `Je prijsindicatie van ${d.company.name}`,
      html: customerEmail(d),
    }),
  ];
  if (!opts.customerOnly) {
    mails.push(
      resend.emails.send({
        // Afzender ontruimAI: een mail "van" je eigen bedrijfsnaam aan jezelf lijkt op
        // vervalsing en belandt in de spam.
        from: sender("ontruimAI", "aanvragen") ?? `ontruimAI <${from}>`,
        to: d.company.email,
        replyTo: d.customer.email,
        subject: `Nieuwe aanvraag van ${d.customer.name}: ${rangeText(d.totalCents)}`,
        html: companyEmail(d),
      }),
    );
  }
  try {
    await Promise.all(mails);
    return { sent: true };
  } catch (err) {
    return { sent: false, error: err instanceof Error ? err.message : "onbekende fout" };
  }
}

/** Seintje aan de beheerder: een nieuw bedrijf heeft zich aangemeld. */
export async function sendNewCompanyNotice(company: Company): Promise<{ sent: boolean }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.QUOTE_FROM_EMAIL;
  const to = adminEmails();
  if (!apiKey || !from || to.length === 0) return { sent: false };
  const res = await mailer(apiKey).emails.send({
    from: sender("ontruimAI", "aanvragen") ?? `ontruimAI <${from}>`,
    to,
    replyTo: company.email,
    subject: `Nieuwe aanmelding: ${company.name}`,
    html: `<div style="font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;max-width:600px;margin:0 auto;color:#0f172a;padding:24px 4px;border-top:4px solid #2563eb">
      <h1 style="font-size:20px;margin:0 0 16px">Nieuwe aanmelding</h1>
      <p style="font-size:14px"><strong>${esc(company.name)}</strong> · ${esc(company.email)}</p>
      <p style="font-size:14px">Het bedrijf heeft een account aangemaakt en loopt nu de proefperiode.</p>
    </div>`,
  });
  return { sent: !res.error };
}
