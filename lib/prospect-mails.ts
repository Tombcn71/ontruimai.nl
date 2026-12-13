import type { Prospect } from "@/lib/db";
import { mailer, sender } from "@/lib/mailer";
import { CONTACT_EMAIL } from "@/lib/plans";
import { mailOpening } from "@/app/admin/opening";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Eerste mail aan een ontruimer zonder WhatsApp. Verstuurd via mail.ontruimai.nl; antwoorden gaan naar info@. */
export async function sendOpeningMail(p: Prospect): Promise<{ ok: true } | { ok: false; error: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = sender("Tom van ontruimAI", "tom");
  if (!apiKey || !from) return { ok: false, error: "Mail is niet ingesteld (RESEND_API_KEY of QUOTE_FROM_EMAIL)." };
  if (!p.email) return { ok: false, error: "Dit bedrijf heeft geen e-mailadres." };

  const { subject, text } = mailOpening(p.contactName, p.companyName);
  const html = `<div style="font-family:system-ui,-apple-system,sans-serif;font-size:15px;line-height:1.55;color:#0f172a">${esc(text).replace(/\n/g, "<br>")}</div>`;

  const res = await mailer(apiKey).emails.send({ from, to: p.email, replyTo: CONTACT_EMAIL, subject, html, text });
  return res.error ? { ok: false, error: res.error.message } : { ok: true };
}
