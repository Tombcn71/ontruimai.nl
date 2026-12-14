"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { SignUp } from "@clerk/nextjs";
import { upload } from "@vercel/blob/client";
import { Mail, Upload } from "lucide-react";
import { clearanceExampleCents } from "@/lib/pricing";
import type { Company } from "@/lib/db";
import { PROBEER_ROOMS, isEmail, isMobiel, probeerInventory, type ProbeerData } from "@/lib/probeer";
import { KamerTest } from "@/app/_components/kamer-test";
import { PriceLevel } from "@/app/dashboard/tarieven/tariff-form";
import { Logo } from "@/app/_components/logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { meldAan, saveDraft } from "./actions";
import { AdresVeld } from "./adres-veld";
import { ZoekBedrijf } from "./zoek-bedrijf";

const euro = (cents: number) =>
  (cents / 100).toLocaleString("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
// Voorbeelddatum in de mail: een echte datum, de eerste zaterdag over drie weken.
const voorbeeldDatum = (() => {
  const d = new Date();
  d.setDate(d.getDate() + 21);
  d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7));
  return d.toLocaleDateString("nl-NL", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
})();

// Zelfde woningen als op de tariefpagina in het dashboard.
const WONINGEN = [
  { title: "Studio", areaM2: 35, m3: 14 },
  { title: "Appartement", areaM2: 75, m3: 30 },
  { title: "Tussenwoning", areaM2: 120, m3: 50 },
  { title: "Hoekwoning", areaM2: 135, m3: 56 },
  { title: "Vrijstaande woning", areaM2: 180, m3: 75 },
];


// Eigen blauwe schuif: de standaardschuif is in sommige browsers grijs of zwart.
const SCHUIF_CSS = `
.probeer input::placeholder{color:#a8b3c2;opacity:1}
.probeer input[type=range]{-webkit-appearance:none;appearance:none;height:8px;border-radius:99px;background:linear-gradient(to right,#2563eb var(--fill),#e2e8f0 var(--fill))}
.probeer input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:26px;border-radius:99px;background:#2563eb;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35)}
.probeer input[type=range]::-moz-range-thumb{width:20px;height:20px;border-radius:99px;background:#2563eb;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35)}
`;

export function Probeer({
  slug,
  initial,
  status,
  tariffs,
}: {
  slug: string;
  initial: ProbeerData;
  status: string;
  tariffs: Company;
}) {
  const [data, setData] = useState<ProbeerData>(initial);
  const [saved, setSaved] = useState(false);
  const [showSignUp, setShowSignUp] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [logoBusy, setLogoBusy] = useState(false);
  // Direct tonen wat hij kiest, ook terwijl het uploaden nog bezig is.
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const first = useRef(true);

  const patch = (p: Partial<ProbeerData>) => setData((d) => ({ ...d, ...p }));

  // Alles wordt na een korte pauze bewaard aan de link.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setSaved(false);
    const t = setTimeout(() => {
      saveDraft(slug, data).then(() => setSaved(true), () => {});
    }, 800);
    return () => clearTimeout(t);
  }, [data, slug]);

  const factor = 1 + data.pct / 100;
  const base = useMemo(() => ({ ...tariffs, priceFactor: factor.toFixed(2) }), [tariffs, factor]);

  // De kamers die hij heeft aangetikt: daar rekent de pagina zijn prijs uit.
  const test = useMemo(() => {
    const m3 = probeerInventory(data).reduce((n, i) => n + i.quantity * i.volumeM3, 0);
    return { m3, totalCents: clearanceExampleCents(base, m3) };
  }, [base, data]);

  const voorbeelden = WONINGEN.map((v) => ({ ...v, totalCents: clearanceExampleCents(base, v.m3) }));

  async function chooseLogo(file: File) {
    setLogoBusy(true);
    setError(null);
    setLogoPreview(URL.createObjectURL(file));
    try {
      const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
      const blob = await upload(`logos/probeer/${slug}/logo.${ext}`, file, {
        access: "public",
        handleUploadUrl: "/api/probeer/logo-upload",
      });
      patch({ logoUrl: blob.url });
    } catch {
      setLogoPreview(null);
      setError("Uploaden mislukt. Gebruik een PNG, JPG of WebP van maximaal 30 MB.");
    }
    setLogoBusy(false);
  }

  async function aanmelden() {
    setBusy(true);
    setError(null);
    const res = await meldAan(slug, data).catch(() => ({ ok: false, error: "Er ging iets mis. Probeer het nog eens." }));
    setBusy(false);
    if (res.ok) setShowSignUp(true);
    else setError(res.error ?? "Er ging iets mis.");
  }

  const missing = PROBEER_ROOMS.length - data.rooms.length;
  const phoneOk = isMobiel(data.phone);
  // Alles is verplicht; onder de knop staat wat nog ontbreekt.
  const nogNodig = [
    !data.name.trim() && "bedrijfsnaam",
    !(data.adres && data.postcode && data.huisnummer) && "adres (kies uit de lijst)",
    !phoneOk && "06-nummer",
    !isEmail(data.email) && "e-mailadres",
  ].filter(Boolean);

  // Blauw randje om het eerstvolgende veld dat nog moet; ingevulde velden krijgen een zacht blauw randje.
  const klaar = {
    name: !!data.name.trim(),
    adres: !!data.adres && !!data.postcode && !!data.huisnummer,
    phone: phoneOk,
    email: isEmail(data.email),
  };
  const volgende = (Object.keys(klaar) as (keyof typeof klaar)[]).find((k) => !klaar[k]);
  const rand = (k: keyof typeof klaar) =>
    k === volgende ? "border-2 border-[#2563eb] ring-4 ring-[#2563eb]/20" : klaar[k] ? "border-[#2563eb]/60 bg-[#f8fbff]" : "";

  if (showSignUp) {
    return (
      <div className="min-h-dvh bg-linear-to-b from-[#eff6ff] to-white px-4 pb-10 pt-6">
        <div className="mx-auto flex w-full max-w-md flex-col items-center gap-5">
          <Logo />
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight">Maak je account aan</h1>
            <p className="mt-2 text-slate-700">Je gegevens en prijzen staan klaar. Nog één stap.</p>
          </div>
          <div className="flex w-full justify-center">
            <SignUp
              routing="hash"
              initialValues={{ emailAddress: data.email.trim() }}
              forceRedirectUrl="/dashboard"
              signInForceRedirectUrl="/dashboard"
              appearance={{ elements: { rootBox: "w-full max-w-full", cardBox: "w-full max-w-full" } }}
            />
          </div>
          <button type="button" onClick={() => setShowSignUp(false)} className="text-sm text-slate-700 underline">
            ← Terug naar mijn gegevens
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="probeer min-h-full bg-linear-to-b from-[#eff6ff] to-white to-[40rem] px-4 pb-12 pt-6" style={{ "--muted-foreground": "#334155", "--fill": `${50 + data.pct}%` } as React.CSSProperties}>
      <style>{SCHUIF_CSS}</style>
      <style>{`@keyframes probeer-pop{from{opacity:0;transform:translate(-50%,-50%) scale(.6)}to{opacity:1;transform:translate(-50%,-50%) scale(1)}}`}</style>
      <div className="mx-auto w-full max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <Logo />
          <span className="text-xs text-slate-700">{saved ? "Bewaard aan deze link" : " "}</span>
        </div>
        <div className="py-4">
          <h1 className="text-5xl font-bold tracking-tight">
            Probeer <span className="text-[#2563eb]">ontruimAI.</span>
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Zet je bedrijf in 2 minuten op ontruimAI. Je KvK-nummer en IBAN vul je later veilig in je eigen dashboard in.
          </p>
        </div>

        {status === "aangemeld" && (
          <p className="rounded-xl border border-[#dbeafe] bg-[#eff6ff] p-3 text-sm text-[#1d4ed8]">
            Je bent aangemeld. <Link href="/inloggen" className="font-semibold underline">Log in</Link> om verder te gaan.
          </p>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Je bedrijf</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <ZoekBedrijf
              onKies={(placeId, g) =>
                patch({
                  placeId,
                  name: g.name,
                  adres: g.adres,
                  postcode: g.postcode,
                  huisnummer: g.huisnummer,
                  plaats: g.plaats,
                  website: g.website,
                  rating: g.rating,
                  reviewCount: g.reviewCount,
                  // Alleen een mobiel nummer overnemen; een vast nummer vult hij zelf aan met zijn 06.
                  ...(/^(06|\+316)/.test(g.phone.replace(/[\s-]/g, "")) ? { phone: g.phone } : {}),
                })
              }
            />
            <div className="grid gap-1.5">
              <Label htmlFor="name">Bedrijfsnaam</Label>
              <Input className={rand("name")} id="name" value={data.name} onChange={(e) => patch({ name: e.target.value })} autoComplete="organization" />
            </div>
            <AdresVeld value={data.adres} className={rand("adres")} onChange={patch} />
            <div className="grid gap-1.5">
              <Label htmlFor="phone">06-nummer</Label>
              <Input className={rand("phone")} id="phone" type="tel" inputMode="tel" placeholder="Bijv. 06 12345678" value={data.phone} onChange={(e) => patch({ phone: e.target.value })} autoComplete="tel" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="email">E-mailadres voor je boekingen</Label>
              <Input className={rand("email")} id="email" type="email" inputMode="email" placeholder="Bijv. info@jouwbedrijf.nl" value={data.email} onChange={(e) => patch({ email: e.target.value })} autoComplete="email" />
            </div>
            <div className="flex items-center gap-4">
              {(logoPreview ?? data.logoUrl) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={(logoPreview ?? data.logoUrl)!} alt="Je logo" className="size-16 rounded-xl border bg-white object-contain" />
              )}
              <Button asChild variant="outline" className={logoBusy ? "pointer-events-none opacity-50" : "cursor-pointer"}>
                <label>
                  <Upload /> {logoBusy ? "Bezig met opslaan…" : logoPreview ?? data.logoUrl ? "Ander logo" : "Upload je logo"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    disabled={logoBusy}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = "";
                      if (f) void chooseLogo(f);
                    }}
                  />
                </label>
              </Button>
              {!data.logoUrl && <span className="text-xs text-slate-700">Mag ook later</span>}
            </div>
          </CardContent>
        </Card>

        <PriceLevel pct={data.pct} setPct={(n) => patch({ pct: n })} prijzen={voorbeelden} />

        <Card>
          <CardHeader>
            <CardTitle>Test met een voorbeeldwoning</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Dit is een voorbeeld: een appartement van 75 m². Tik de kamers aan. Zo ziet ontruimAI wat er uit de woning moet, en wat jij daarvoor rekent. Tik op een label om een spul weg te halen.
            </p>
            <KamerTest data={data} patch={patch} />
            {data.rooms.length > 0 && (
              <div className="flex items-center justify-between rounded-xl border-2 border-[#2563eb] bg-[#eff6ff] px-4 py-3">
                <span className="text-sm font-semibold">
                  Appartement · 75 m² · {String(Math.round(test.m3 * 10) / 10).replace(".", ",")} m³
                </span>
                <span className="text-lg font-bold tabular-nums">{euro(test.totalCents)}</span>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="size-5 text-[#2563eb]" /> Zo komt een aanvraag bij jou binnen
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-hidden rounded-2xl border bg-white">
                <div className="text-sm text-slate-900">
                  <div className="border-b bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700">Postvak IN · nieuw · Nu</div>
                  <div className="space-y-3 px-4 py-4">
                    <p className="text-lg font-bold">Nieuwe aanvraag via ontruimAI</p>
                    <p className="font-bold">Bel de klant direct om de afspraak te bevestigen.</p>
                    <span className="inline-block rounded-full bg-[#2563eb] px-5 py-3 font-bold text-white">Bel 06 12345678</span>
                    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
                      <dt className="text-slate-700">Klant</dt><dd>Sanne de Vries</dd>
                      <dt className="text-slate-700">Datum</dt><dd suppressHydrationWarning>{voorbeeldDatum}</dd>
                      <dt className="text-slate-700">Woning</dt><dd>Appartement, 75 m²</dd>
                      <dt className="text-slate-700">Totaal</dt><dd><strong>{euro(voorbeelden.find((v) => v.title === "Appartement")!.totalCents)}</strong> incl. btw</dd>
                    </dl>
                  </div>
                </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-2">
          <p className="text-center text-sm text-slate-800">Gratis proberen. Alles pas je later aan in je dashboard.</p>
          {error && <p className="text-center text-sm text-destructive">{error}</p>}
          <Button size="lg" className="h-12 w-full text-base" disabled={busy || nogNodig.length > 0 || missing > 0} onClick={aanmelden}>
            {busy ? "Even geduld…" : "Zet me op ontruimAI"}
          </Button>
          {(nogNodig.length > 0 || missing > 0) && (
            <p className="text-center text-sm font-semibold text-red-600" role="alert">
              Nog nodig: {[...nogNodig, missing > 0 && `alle kamers aantikken (${data.rooms.length} van ${PROBEER_ROOMS.length})`].filter(Boolean).join(", ")}.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
