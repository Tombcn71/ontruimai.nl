"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";

/**
 * "Je offerte is verstuurd naar …": verschijnt rustig bovenaan de offerte direct na het aanvragen
 * en verdwijnt na een paar seconden vanzelf.
 */
export function VerstuurdBalk({ email, kleur }: { email: string; kleur: string }) {
  const [zichtbaar, setZichtbaar] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setZichtbaar(false), 7000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div
      aria-live="polite"
      className={`overflow-hidden transition-all duration-700 ease-out ${zichtbaar ? "mb-4 max-h-24 opacity-100" : "mb-0 max-h-0 opacity-0"}`}
    >
      <div
        className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-white shadow-sm"
        style={{ background: kleur }}
      >
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white/20">
          <Check className="size-4" />
        </span>
        <span>
          Je offerte is verstuurd naar <strong className="font-semibold">{email}</strong>
        </span>
      </div>
    </div>
  );
}
