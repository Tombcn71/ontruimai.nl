"use client";

import { useState } from "react";
import Link from "next/link";
import { ScanInfo } from "@/app/_components/scan-info";
import {
  PLANS,
  PLAN_ORDER,
  yearlyPerMonthEuros,
  type BillingInterval,
  type Plan,
  type PlanId,
} from "@/lib/plans";

// Teksten per plan; aantallen (gebruikers, scans, prijzen) komen uit `lib/plans.ts`.
const PLAN_TAGLINE: Record<PlanId, string> = {
  basic: "Voor de zelfstandige ontruimer, alleen of met z'n tweeën.",
  pro: "Voor groeiende ontruimingsbedrijven met personeel, busjes of een planner.",
  premium: "Meer gebruikers of meer scans nodig? We maken een pakket dat bij je past.",
};

type Feature = {
  text: string;
  /** Verschilt per plan: blauw en vet, zodat je kaarten horizontaal vergelijkt. */
  highlight?: boolean;
  scanInfo?: boolean;
};

/** Basic: de volledige lijst. Pro: "Alles uit Basic, plus" en wat erbij komt. Het aantal scans komt uit `lib/plans.ts`. */
function planFeatures(plan: Plan): Feature[] {
  const scans: Feature = {
    text: `${plan.scans === null ? "Onbeperkt" : plan.scans.toLocaleString("nl-NL")} inboedelscans per maand${plan.fairUse ? " (fair use)" : ""}`,
    highlight: true,
    scanInfo: true,
  };
  if (plan.id === "pro") {
    return [
      scans,
      { text: "Alles uit Basic, plus:" },
      { text: "Meerdere gebruikers / teamaccounts (voor planner, uitvoerders of kantoor)" },
      { text: "Overzichtelijke planning en statusbeheer van aanvragen, offertes en facturen" },
      { text: "Prioriteit bij support en snellere opvolging" },
    ];
  }
  return [
    scans,
    { text: "Widget op je eigen website (in 5 minuten live)" },
    { text: "Complete offertes en automatische facturen vanuit één dashboard" },
    { text: "Offerte direct naar je klant én in jouw mailbox" },
    { text: "Dashboard met aanvragen, foto's en inboedellijsten" },
    { text: "White-label: eigen bedrijfsnaam en huisstijlkleur" },
    { text: "Tarieven volledig instelbaar (m³, km en toeslagen)" },
    { text: "Automatische herinnering bij openstaande offertes" },
    { text: "Automatisch reviewverzoek na de ontruiming" },
  ];
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
    >
      <path
        fillRule="evenodd"
        d="M16.7 5.3a1 1 0 0 1 0 1.4l-7.5 7.5a1 1 0 0 1-1.4 0l-3.5-3.5a1 1 0 1 1 1.4-1.4l2.8 2.79 6.8-6.79a1 1 0 0 1 1.4 0Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

const euro = (cents: number) =>
  new Intl.NumberFormat("nl-NL", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(
    cents / 100,
  );

/**
 * Prijskaarten met de schakelaar Maandelijks / Jaarlijks.
 */
export function PricingCards() {
  const [interval, setInterval] = useState<BillingInterval>("month");
  const showPrices = true;

  return (
    <>
      <p className="mx-auto mt-6 max-w-2xl text-center text-lg font-medium text-balance">
        Eén bespaarde bezichtiging of één extra klus per maand en je hebt de kosten van ontruimAI er al ruim uit.
      </p>
      {showPrices && (
      <div className="mt-8 flex justify-center">
        <div
          role="radiogroup"
          aria-label="Betaalperiode"
          className="inline-flex items-center rounded-full border border-border bg-background p-1 text-sm font-medium shadow-sm"
        >
          {(
            [
              { key: "month", label: "Maandelijks" },
              { key: "year", label: "Jaarlijks" },
            ] as const
          ).map((o) => (
            <button
              key={o.key}
              type="button"
              role="radio"
              aria-checked={interval === o.key}
              onClick={() => setInterval(o.key)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 transition ${
                interval === o.key ? "bg-brand-600 text-white" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>
      )}

      <div className={`${showPrices ? "mt-10" : "mt-12"} grid items-stretch gap-4 sm:grid-cols-2 mx-auto max-w-3xl lg:gap-6`}>
        {PLAN_ORDER.map((id) => PLANS[id]).map((plan) => {
          return (
            <div key={plan.id}>
              <div
                className="flex h-full flex-col rounded-2xl border border-border bg-background p-6 shadow-sm lg:p-8"
              >
                <h3 className="text-lg font-semibold">
                  {plan.label} <span className="font-normal text-muted-foreground">({plan.audience})</span>
                </h3>
                <p className="mt-1 min-h-11 text-sm text-muted-foreground">{PLAN_TAGLINE[plan.id]}</p>
                {showPrices ? (
                <>
                <p className="mt-5 flex items-baseline gap-1">
                  <span className="text-4xl font-bold tracking-tight">
                    €{interval === "year" ? yearlyPerMonthEuros(plan) : plan.priceCents / 100}
                  </span>
                  <span className="text-sm text-muted-foreground">/ maand</span>
                </p>
                <p className="mt-1 min-h-5 text-sm text-muted-foreground">
                  {interval === "year" ? (
                    <>
                      {euro(plan.yearlyCents)} per jaar ·{" "}
                      <span className="text-muted-foreground/80 line-through">{euro(plan.priceCents * 12)}</span>
                    </>
                  ) : (
                    "Maandelijks opzegbaar"
                  )}
                </p>
                <p className="mt-2">
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                    {interval === "year" ? "2 maanden gratis" : "Jaarlijks: 2 maanden gratis"}
                  </span>
                </p>
                </>
                ) : (
                  <p className="mt-5 text-sm font-semibold text-brand-700">Prijs in het adviesgesprek</p>
                )}
                <ul className="mt-6 flex-1 space-y-3 text-sm text-muted-foreground">
                  {planFeatures(plan).map((f) => (
                    <li
                      key={f.text}
                      className={`flex gap-2.5 ${f.highlight ? "font-semibold text-brand-700" : ""}`}
                    >
                      <CheckIcon />
                      <span>
                        {f.text}
                        {f.scanInfo && <ScanInfo />}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/kies-plan?plan=${plan.id}`}
                  className={`mt-8 rounded-full px-6 py-3 text-center font-semibold ${
                    "bg-brand-600 text-white hover:opacity-90"
                  }`}
                >
                  Probeer {plan.label} gratis
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
