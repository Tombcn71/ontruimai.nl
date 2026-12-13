import type { NextRequest } from "next/server";
import { getCompanyById } from "@/lib/companies";
import { getLeadForBooking } from "@/lib/leads";
import { offerteBestandsnaam } from "@/lib/offerte";
import { renderOffertePdf } from "@/lib/offerte-pdf";

export const runtime = "nodejs";

/** Offerte als pdf voor de klant, via de unieke offertelink (geen inlog). */
export async function GET(req: NextRequest, ctx: RouteContext<"/boeken/[leadId]/pdf">) {
  const { leadId } = await ctx.params;
  const token = req.nextUrl.searchParams.get("t") ?? "";
  const lead = await getLeadForBooking(leadId, token);
  const company = lead ? await getCompanyById(lead.companyId) : null;
  if (!lead || !company) return new Response("Offerte niet gevonden", { status: 404 });

  const pdf = await renderOffertePdf(company, lead);
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${offerteBestandsnaam(lead)}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
