"use client";

import { useEffect, useRef, useState } from "react";
import type { LeadSource } from "@/lib/leads";
import { MoveFlow } from "./move-flow";
import { ContactFallback } from "./contact-fallback";

type CompanyPublic = {
  id: string;
  name: string;
  logoUrl: string | null;
  primaryColor: string;
  phone: string | null;
  serviceType: "verhuizen" | "ontruimen" | "beide";
};

/** De ontruimwidget: de klant maakt foto's en krijgt een prijsindicatie. */
export function Widget({
  company,
  demo = false,
  preview = false,
  source = "onsite",
  backUrl = null,
  showName = false,
  limitReached = false,
}: {
  company: CompanyPublic;
  demo?: boolean;
  preview?: boolean;
  source?: LeadSource;
  /** Website van het bedrijf, alleen op de losse pagina. */
  backUrl?: string | null;
  /** Bedrijfsnaam bovenin; alleen op de losse pagina (in de pop-up zit de klant al op de site). */
  showName?: boolean;
  /** Scans op: alleen een contactformulier, geen scan of prijs. */
  limitReached?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  // Alle accenten in de widget (knoppen, koppen) in de kleur van het bedrijf.
  const accentStyle = { "--accent": company.primaryColor } as React.CSSProperties;
  const [step, setStep] = useState(0);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const post = () => {
      window.parent?.postMessage({ type: "ontruimai:height", id: company.id, height: el.scrollHeight }, "*");
    };
    post();
    const ro = new ResizeObserver(post);
    ro.observe(el);
    return () => ro.disconnect();
  }, [company.id]);

  if (limitReached) {
    return (
      <div ref={rootRef} style={accentStyle} className="bg-white text-slate-900">
        <ContactFallback company={company} source={source} showName={showName} showToggle={false} forcedType="ontruiming" />
      </div>
    );
  }

  return (
    <div ref={rootRef} style={accentStyle} className="bg-white text-slate-900">
      <MoveFlow
        company={company}
        demo={demo}
        preview={preview}
        source={source}
        backUrl={backUrl}
        showName={showName}
        appChrome
        showToggle={false}
        moveType="ontruiming"
        setMoveType={() => {}}
        step={step}
        setStep={setStep}
      />
    </div>
  );
}
