import type { Metadata } from "next";
import { DemoSpeler } from "@/app/_components/demo-speler";

export const metadata: Metadata = {
  alternates: { canonical: "/demo" },
  title: { absolute: "ontruimAI: bekijk de demo" },
  description: "Bekijk in 40 seconden hoe je klant op jouw website een prijs en offerte krijgt.",
  robots: { index: false },
  openGraph: {
    title: "Offertes in 1 minuut via je website",
    description: "Bekijk in 40 seconden hoe je klant op jouw website een prijs en offerte krijgt.",
  },
};

/** Losse demolink om te delen (bijv. via WhatsApp): de video meteen schermvullend. Het kruisje gaat naar de homepage. */
export default function DemoPage() {
  return (
    <div className="min-h-dvh bg-black">
      <DemoSpeler calendlyUrl={process.env.CALENDLY_URL ?? null} from="demo-link" startOpen sluitNaar="/" />
    </div>
  );
}
