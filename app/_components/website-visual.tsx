import { Phone, Sparkles, Truck } from "lucide-react";

/**
 * Hero: de website van een ontruimer met de knop "Gratis AI-prijsindicatie".
 * Stilstaand, zodat de pagina rustig blijft.
 */
export function WebsiteVisual() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-background shadow-xl">
      <div className="flex items-center gap-1.5 border-b border-border bg-muted px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-red-400" />
        <span className="size-2.5 rounded-full bg-amber-400" />
        <span className="size-2.5 rounded-full bg-emerald-400" />
        <span className="ml-3 rounded-md bg-background px-3 py-0.5 text-xs text-muted-foreground">
          jouwontruimbedrijf.nl
        </span>
      </div>
      {/* Menubalk van de ontruimerssite */}
      <div className="flex items-center justify-between bg-white px-4 py-2.5 text-slate-900">
        <span className="flex min-w-0 items-center gap-1.5 text-xs font-bold sm:text-sm">
          <Truck className="size-4 shrink-0 text-brand-600" /> <span className="truncate">Jouw Ontruimbedrijf</span>
        </span>
        <span className="flex shrink-0 items-center gap-4 text-[10px] text-slate-600 sm:text-xs">
          <span className="hidden gap-4 sm:flex">
            <span>Ontruimen</span>
            <span>Werkgebied</span>
            <span>Contact</span>
          </span>
          {/* Bellen kan gewoon nog: de AI-knop komt ernaast, niet in de plaats */}
          <span className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-2 py-1 font-semibold whitespace-nowrap text-white sm:gap-1.5 sm:px-2.5">
            <Phone className="size-2.5 sm:size-3" aria-hidden="true" /> 06 12 34 56 78
          </span>
        </span>
      </div>
      {/* Hero met foto en de knop */}
      <div className="relative h-72 sm:h-80">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/voorbeeldwoningen/appartement/woonkamer.jpg"
          alt="Een woonkamer die ontruimd moet worden."
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-r from-slate-900/75 via-slate-900/40 to-transparent" />
        {/* WhatsApp-rondje rechtsonder, zoals op de meeste ontruimerssites */}
        <span className="absolute right-4 bottom-4 flex size-10 items-center justify-center rounded-full bg-[#25d366] text-white shadow-lg">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-5">
            <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35ZM12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.56.93.95-3.47-.22-.36a9.39 9.39 0 0 1-1.44-5.01c0-5.19 4.23-9.42 9.43-9.42a9.36 9.36 0 0 1 6.66 2.76 9.36 9.36 0 0 1 2.76 6.67c0 5.2-4.23 9.42-9.43 9.42Zm8.02-17.44A11.27 11.27 0 0 0 12.05.75C5.8.75.72 5.83.72 12.08c0 2 .52 3.95 1.52 5.67L.62 23.25l5.63-1.48a11.3 11.3 0 0 0 5.8 1.48h.01c6.25 0 11.33-5.08 11.33-11.33 0-3.03-1.18-5.87-3.32-8.01Z" />
          </svg>
        </span>
        <div className="absolute top-14 left-5 max-w-[13rem] text-white sm:top-20 sm:max-w-[15rem]">
          <p className="text-lg leading-tight font-bold sm:text-xl">Woning ontruimen zonder zorgen</p>
          <p className="mt-1 text-xs text-white/80">Al 15 jaar jouw ontruimer in de regio.</p>
          {/* ai-glans: om de paar seconden een lichtstreep van links naar rechts (globals.css) */}
          <span className="ai-glans relative mt-3 inline-flex items-center gap-1.5 overflow-hidden rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold shadow sm:text-[13px]">
            <Sparkles className="size-3" /> Gratis AI-prijsindicatie
          </span>
        </div>
      </div>
    </div>
  );
}
