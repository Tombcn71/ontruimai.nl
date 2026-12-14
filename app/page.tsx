import Link from "next/link";
import {
  Camera,
  Check,
  Code2,
  Keyboard,
  MapPin,
  SlidersHorizontal,
  Zap,
} from "lucide-react";
import { Logo } from "@/app/_components/logo";
import { GreenTheme } from "@/app/_components/green-theme";
import { SmoothAnchors } from "@/app/_components/smooth-anchors";
import { MobileMenu } from "@/app/_components/mobile-menu";
import { DemoSpeler } from "@/app/_components/demo-speler";
import { WebsiteVisual } from "@/app/_components/website-visual";
import { PricingCards } from "@/app/_components/pricing-cards";
import { PlatformLogos } from "@/app/_components/platform-logos";

const STAPPEN = [
  {
    Icon: SlidersHorizontal,
    titel: "Stel je prijs in",
    tekst:
      "De gemiddelde prijzen van Nederland staan al klaar. Schuif naar onder of boven het gemiddelde.",
  },
  {
    Icon: Code2,
    titel: "Wij zetten de knop op je website",
    tekst: "In 5 minuten staat er een knop op je eigen site.",
  },
  {
    Icon: Camera,
    titel: "Je klant maakt foto's",
    tekst:
      "De AI telt de inboedel en geeft direct een prijsindicatie. Jij belt terug als het serieus is.",
  },
];

const VOORDELEN = [
  {
    Icon: Zap,
    titel: "Als eerste met een prijs",
    tekst:
      "Binnen een minuut heeft je klant jouw offerte, zonder dat je langs hoeft. Hij kiest niet voor een ander die sneller was.",
  },
  {
    Icon: MapPin,
    titel: "Alleen langs bij wie al wil",
    tekst:
      "Je klant kent de prijs al voordat je komt. Geen uren en kilometers meer voor klanten die toch niet kopen.",
  },
  {
    Icon: Keyboard,
    titel: "Nooit meer avonden typwerk",
    tekst: "Offertes en facturen vollledig automatisch, met jouw naam en prijs",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-full flex-col">
      <GreenTheme />
      <SmoothAnchors />
      <header className="relative border-b">
        <div className="mx-auto grid h-16 w-full max-w-5xl grid-cols-[1fr_auto_1fr] items-center px-6">
          <Logo className="text-lg" />
          <nav className="hidden items-center gap-8 text-sm font-medium md:flex">
            <a href="#voordelen" className="hover:text-primary">
              Wat win je
            </a>
            <a href="#prijzen" className="hover:text-primary">
              Wat kost het
            </a>
            <a href="#zo-werkt-het" className="hover:text-primary">
              Hoe werkt het
            </a>
          </nav>
          <div className="col-start-3 justify-self-end">
            <Link
              href="/inloggen"
              className="hidden text-sm font-medium hover:text-primary md:inline">
              Inloggen
            </Link>
            <MobileMenu />
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="bg-linear-to-b from-[#eff6ff] to-background">
          <div className="mx-auto w-full max-w-4xl px-6 pt-10 pb-10 sm:pt-14 sm:pb-12">
            <div className="flex flex-col items-center text-center">
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                Offertes in 1 minuut{" "}
                <span className="text-primary">via je website.</span>
              </h1>
              <p className="mt-4 max-w-2xl text-lg text-muted-foreground sm:text-xl">
                Je klant krijgt op je website direct prijs en offerte. Jij
                krijgt de offerte meteen in je mailbox.
              </p>
              <div className="mt-6 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:justify-center">
                <Link
                  href="/registreren"
                  className="inline-flex h-14 items-center justify-center rounded-xl border-2 border-primary bg-primary px-8 text-lg font-semibold text-primary-foreground transition hover:opacity-90">
                  Probeer gratis
                </Link>
                <DemoSpeler
                  calendlyUrl={process.env.CALENDLY_URL ?? null}
                  from="home"
                />
              </div>
              <p className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="size-4 text-primary" /> Wij zetten de knop
                  in 5 minuten op je website
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="size-4 text-primary" /> 14 dagen gratis
                </span>
              </p>
            </div>
            <div className="mx-auto mt-8 max-w-xl sm:mt-10 lg:max-w-xl">
              <WebsiteVisual />
            </div>
          </div>
        </section>

        <PlatformLogos />

        <section id="voordelen" className="border-t bg-muted">
          <div className="mx-auto w-full max-w-5xl px-6 py-14">
            <h2 className="text-center text-3xl font-bold tracking-tight">
              Wat win je met ontruim<span className="text-primary">AI</span>?
            </h2>
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {VOORDELEN.map(({ Icon, titel, tekst }) => (
                <div
                  key={titel}
                  className="rounded-2xl border bg-background p-6">
                  <span className="flex size-12 items-center justify-center rounded-full border-2 border-primary text-primary">
                    <Icon className="size-6" />
                  </span>
                  <h3 className="mt-4 text-xl font-bold">{titel}</h3>
                  <p className="mt-2 text-muted-foreground">{tekst}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="prijzen" className="border-t">
          <div className="mx-auto w-full max-w-5xl px-6 py-14">
            <h2 className="text-center text-3xl font-bold tracking-tight">
              Kies je pakket
            </h2>
            <p className="mt-2 text-center text-muted-foreground">
              14 dagen gratis proberen, zonder betaalgegevens.
            </p>
            <PricingCards />
          </div>
        </section>

        <section id="zo-werkt-het" className="border-t">
          <div className="mx-auto w-full max-w-5xl px-6 py-14">
            <h2 className="text-center text-3xl font-bold tracking-tight">
              Zo werkt het
            </h2>
            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              {STAPPEN.map(({ Icon, titel, tekst }, i) => (
                <div key={titel} className="rounded-2xl border p-6">
                  <span className="flex size-12 items-center justify-center rounded-full border-2 border-primary text-primary">
                    <Icon className="size-6" />
                  </span>
                  <p className="mt-4 text-sm font-semibold text-muted-foreground">
                    Stap {i + 1}
                  </p>
                  <h3 className="text-xl font-bold">{titel}</h3>
                  <p className="mt-2 text-muted-foreground">{tekst}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto w-full max-w-5xl px-6 py-8 text-sm text-muted-foreground">
          © {new Date().getFullYear()} ontruimAI
        </div>
      </footer>
    </div>
  );
}
