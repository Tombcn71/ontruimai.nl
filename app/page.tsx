import Link from "next/link";
import { Camera, Code2, SlidersHorizontal } from "lucide-react";
import { Logo } from "@/app/_components/logo";
import { GreenTheme } from "@/app/_components/green-theme";
import { WebsiteVisual } from "@/app/_components/website-visual";

const PLATFORMS = [
  "WordPress", "WooCommerce", "Wix", "Squarespace", "Shopify", "Webflow", "Jimdo", "Joomla",
  "Drupal", "Framer", "Duda", "Webnode", "Weebly", "Magento", "Eigen gebouwde site",
];

const STAPPEN = [
  { Icon: SlidersHorizontal, titel: "Stel je prijs in", tekst: "De gemiddelde prijzen van Nederland staan al klaar. Schuif naar onder of boven het gemiddelde." },
  { Icon: Code2, titel: "Wij zetten de knop op je website", tekst: "In 5 minuten staat er een knop op je eigen site." },
  { Icon: Camera, titel: "Je klant maakt foto's", tekst: "De AI telt de inboedel en geeft direct een prijsindicatie. Jij belt terug als het serieus is." },
];

export default function HomePage() {
  return (
    <div className="flex min-h-full flex-col">
      <GreenTheme />
      <header className="border-b">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-6">
          <Logo className="text-lg" />
          <Link href="/inloggen" className="text-sm font-medium hover:text-primary">
            Inloggen
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="bg-linear-to-b from-[#eff6ff] to-background">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 py-14 sm:py-20 lg:grid-cols-2 lg:gap-16">
            <div>
              <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
                AI-prijsindicatie op <span className="text-primary">je website.</span>
              </h1>
              <p className="mt-6 text-lg text-muted-foreground">
                Je klanten krijgen in 5 minuten een prijs voor hun ontruiming. En wij zetten de knop in 5 minuten op je
                website.
              </p>
              <Link
                href="/registreren"
                className="mt-8 inline-block rounded-xl bg-primary px-7 py-3.5 text-lg font-semibold text-primary-foreground transition hover:opacity-90"
              >
                Probeer gratis
              </Link>
            </div>
            <WebsiteVisual />
          </div>
        </section>

        <section className="border-t">
          <div className="mx-auto w-full max-w-5xl px-6 py-10 text-center">
            <p className="text-sm font-semibold tracking-wide text-muted-foreground uppercase">Werkt op elke website</p>
            <ul className="mt-4 flex flex-wrap justify-center gap-2">
              {PLATFORMS.map((p) => (
                <li key={p} className="rounded-full border px-4 py-1.5 text-sm font-medium">
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="border-t">
          <div className="mx-auto grid w-full max-w-5xl gap-4 px-6 py-14 sm:grid-cols-3">
            {STAPPEN.map(({ Icon, titel, tekst }, i) => (
              <div key={titel} className="rounded-2xl border p-6">
                <span className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Icon className="size-5" />
                </span>
                <p className="mt-4 text-sm font-semibold text-muted-foreground">Stap {i + 1}</p>
                <h2 className="text-xl font-bold">{titel}</h2>
                <p className="mt-2 text-muted-foreground">{tekst}</p>
              </div>
            ))}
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
