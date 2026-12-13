"use client";

import { useState } from "react";
import { Check, Copy, Mail } from "lucide-react";

/**
 * Balk onderaan de offerte: delen met familie via WhatsApp of mail, of de link
 * kopiëren. Werkt ook in de widget-laag op de site van de ontruimer.
 */
export function OfferteDelen({ url, bedrijf, kleur }: { url: string; bedrijf: string; kleur: string }) {
  const [gekopieerd, setGekopieerd] = useState(false);
  const tekst = `Offerte van ${bedrijf} voor de ontruiming`;

  async function kopieer() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Oude browser of geblokkeerd klembord: tekstveld-truc.
      const el = document.createElement("textarea");
      el.value = url;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      el.remove();
    }
    setGekopieerd(true);
    setTimeout(() => setGekopieerd(false), 2000);
  }

  const knop = "flex size-11 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50";

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur print:hidden">
      <div className="mx-auto flex max-w-2xl items-center gap-2 lg:max-w-4xl">
        <span className="mr-auto text-base font-semibold text-slate-900">Delen</span>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${tekst}: ${url}`)}`}
          target="_blank"
          rel="noopener"
          aria-label="Delen via WhatsApp"
          className="flex size-11 items-center justify-center rounded-full bg-[#25d366] text-white transition hover:brightness-95"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-5">
            <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35ZM12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.56.93.95-3.47-.22-.36a9.39 9.39 0 0 1-1.44-5.01c0-5.19 4.23-9.42 9.43-9.42a9.36 9.36 0 0 1 6.66 2.76 9.36 9.36 0 0 1 2.76 6.67c0 5.2-4.23 9.42-9.43 9.42Zm8.02-17.44A11.27 11.27 0 0 0 12.05.75C5.8.75.72 5.83.72 12.08c0 2 .52 3.95 1.52 5.67L.62 23.25l5.63-1.48a11.3 11.3 0 0 0 5.8 1.48h.01c6.25 0 11.33-5.08 11.33-11.33 0-3.03-1.18-5.87-3.32-8.01Z" />
          </svg>
        </a>
        <a
          href={`mailto:?subject=${encodeURIComponent(tekst)}&body=${encodeURIComponent(`${tekst}:\n${url}`)}`}
          aria-label="Delen via e-mail"
          className={knop}
        >
          <Mail className="size-5" />
        </a>
        <button type="button" onClick={kopieer} aria-label="Link kopiëren" className={knop}>
          {gekopieerd ? <Check className="size-5" style={{ color: kleur }} /> : <Copy className="size-5" />}
        </button>
      </div>
      {gekopieerd && <p className="mx-auto mt-1 max-w-2xl text-right lg:max-w-4xl text-xs text-slate-500">Link gekopieerd</p>}
    </div>
  );
}
