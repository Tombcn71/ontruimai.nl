import { Document, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import type { Company, Lead } from "@/lib/db";
import { formatDate, formatEuroCents } from "@/lib/format";
import { offerteGeldigTot, offerteInboedel, offerteReferentie } from "@/lib/offerte";

const kleurVan = (c: string) => (/^#[0-9a-fA-F]{6}$/.test(c) ? c : "#2563eb");
// Standaardlettertype (Helvetica) kent geen pijl, wiskundig minteken of m³-superscript.
const pdfTekst = (s: string) => s.replace(/→/g, "–").replace(/−/g, "-");

const s = StyleSheet.create({
  page: { padding: 40, fontSize: 10, color: "#0f172a", fontFamily: "Helvetica" },
  balk: { height: 6, marginHorizontal: -40, marginTop: -40, marginBottom: 28 },
  rij: { flexDirection: "row", justifyContent: "space-between" },
  naam: { fontSize: 18, fontFamily: "Helvetica-Bold" },
  grijs: { color: "#475569", marginTop: 2 },
  titel: { fontSize: 22, fontFamily: "Helvetica-Bold", textAlign: "right" },
  rechts: { textAlign: "right" },
  blok: { marginTop: 22 },
  vet: { fontFamily: "Helvetica-Bold" },
  kop: { fontFamily: "Helvetica-Bold", fontSize: 11, marginBottom: 6 },
  lijn: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4, borderBottomWidth: 0.5, borderBottomColor: "#e2e8f0" },
  som: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 },
  noot: { marginTop: 22, padding: 12, backgroundColor: "#f8fafc", borderRadius: 4, color: "#334155", lineHeight: 1.4 },
});

function OffertePdf({ company, lead }: { company: Company; lead: Lead }) {
  const kleur = kleurVan(company.primaryColor);
  const inboedel = offerteInboedel(lead);
  const volume = Number(lead.totalVolumeM3);
  return (
    <Document title={`Offerte ${offerteReferentie(lead)}`} author={company.name}>
      <Page size="A4" style={s.page}>
        <View style={[s.balk, { backgroundColor: kleur }]} />
        <View style={s.rij}>
          <View>
            <Text style={[s.naam, { color: kleur }]}>{company.name}</Text>
            {company.baseAddress && <Text style={s.grijs}>{company.baseAddress}</Text>}
            {company.phone && <Text style={s.grijs}>{company.phone}</Text>}
            <Text style={s.grijs}>{company.email}</Text>
            {company.website && <Text style={s.grijs}>{company.website}</Text>}
          </View>
          <View>
            <Text style={s.titel}>Offerte</Text>
            <Text style={[s.grijs, s.rechts]}>Referentie: {offerteReferentie(lead)}</Text>
            <Text style={[s.grijs, s.rechts]}>Datum: {formatDate(lead.createdAt)}</Text>
            <Text style={[s.grijs, s.rechts]}>Geldig tot: {formatDate(offerteGeldigTot(lead))}</Text>
            {company.kvkNumber && <Text style={[s.grijs, s.rechts]}>KvK: {company.kvkNumber}</Text>}
          </View>
        </View>

        <View style={s.blok}>
          <Text style={s.vet}>Voor</Text>
          <Text style={s.grijs}>{lead.customerName}</Text>
          {lead.fromAddress && <Text style={s.grijs}>{pdfTekst(lead.fromAddress)}</Text>}
          <Text style={s.grijs}>{lead.customerEmail}</Text>
          {lead.customerPhone && <Text style={s.grijs}>{lead.customerPhone}</Text>}
        </View>

        <View style={s.blok}>
          <Text style={s.kop}>
            Ontruiming{volume > 0 ? ` · ${volume.toLocaleString("nl-NL", { maximumFractionDigits: 1 })} m3 inboedel` : ""}
            {lead.moveDate ? ` · voorkeursdatum ${formatDate(lead.moveDate)}` : ""}
          </Text>
          {lead.priceBreakdown.map((l, i) => (
            <View key={i} style={s.lijn}>
              <Text style={{ color: "#475569" }}>{pdfTekst(l.label)}</Text>
              <Text>{formatEuroCents(l.amountCents)}</Text>
            </View>
          ))}
          <View style={[s.som, { marginTop: 6 }]}>
            <Text style={{ color: "#475569" }}>Subtotaal</Text>
            <Text>{formatEuroCents(lead.subtotalCents)}</Text>
          </View>
          <View style={s.som}>
            <Text style={{ color: "#475569" }}>Btw</Text>
            <Text>{formatEuroCents(lead.vatCents)}</Text>
          </View>
          <View style={[s.som, { marginTop: 6 }]}>
            <Text style={[s.vet, { fontSize: 13, color: kleur }]}>Prijsindicatie incl. btw</Text>
            <Text style={[s.vet, { fontSize: 13, color: kleur }]}>{formatEuroCents(lead.totalCents)}</Text>
          </View>
        </View>

        {inboedel.length > 0 && (
          <View style={s.blok}>
            <Text style={s.kop}>Herkende inboedel</Text>
            {inboedel.map((r, i) => (
              <View key={i} style={s.lijn}>
                <Text style={{ color: "#475569" }}>
                  {pdfTekst(r.name)}
                  {r.room ? ` (${pdfTekst(r.room)})` : ""}
                </Text>
                <Text>{r.quantity}×</Text>
              </View>
            ))}
          </View>
        )}

        <Text style={s.noot}>
          Deze prijsindicatie is automatisch berekend op basis van foto&apos;s van de woning. {company.name} bevestigt de
          definitieve prijs met u. Vragen? Neem contact op via {company.phone ? `${company.phone} of ` : ""}
          {company.email}.
        </Text>
      </Page>
    </Document>
  );
}

export function renderOffertePdf(company: Company, lead: Lead): Promise<Buffer> {
  return renderToBuffer(<OffertePdf company={company} lead={lead} />);
}
