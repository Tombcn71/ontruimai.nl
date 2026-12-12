"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Bath, Bed, Briefcase, Pointer, Sofa, Sparkles, Table, Trash2, Utensils, X } from "lucide-react";

// Tijdlijn in stappen van 100 ms: pijl verschijnt, gaat naar de knop, klikt,
// het venster staat open, sluit weer.
const T_MOVE = 10;
const T_CLICK = 20;
const T_OPEN = 22;
const T_CLOSE = 75;
const T_END = 90;

/**
 * Onsite-kop: de website van een verhuizer. Een muispijl klikt op "Offerte in 1
 * minuut" en het venster opent over de site. Speelt alleen als hij in beeld is;
 * zonder animatie (reduced motion) staat het venster meteen open.
 */
export function WebsiteVisual() {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let id: ReturnType<typeof setInterval> | undefined;
    const io = new IntersectionObserver(([e]) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setT(T_OPEN);
        return;
      }
      if (e.isIntersecting && !id) id = setInterval(() => setT((x) => (x + 1) % T_END), 100);
      if (!e.isIntersecting && id) {
        clearInterval(id);
        id = undefined;
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      if (id) clearInterval(id);
    };
  }, []);

  const atButton = t >= T_MOVE && t < T_CLOSE;
  const clicking = t >= T_CLICK && t < T_OPEN + 1;
  const open = t >= T_OPEN && t < T_CLOSE;
  // De pijl staat al op de site en zwerft even rond voordat hij naar de knop gaat.
  const pointer = atButton ? "translate(0, 0)" : t >= 4 && t < T_MOVE ? "translate(115px, 0px)" : "translate(160px, 45px)";

  return (
    <div ref={ref}>
      <div className="overflow-hidden rounded-2xl border border-border bg-background shadow-xl">
      <div className="flex items-center gap-1.5 border-b border-border bg-muted px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-red-400" />
        <span className="size-2.5 rounded-full bg-amber-400" />
        <span className="size-2.5 rounded-full bg-emerald-400" />
        <span className="ml-3 rounded-md bg-background px-3 py-0.5 text-xs text-muted-foreground">
          jouwontruimbedrijf.nl
        </span>
      </div>
      {/* Menubalk van de verhuizerssite */}
      <div className="flex items-center justify-between bg-white px-4 py-2.5 text-slate-900">
        <span className="flex items-center gap-1.5 text-sm font-bold">
          <Trash2 className="size-4 text-brand-600" /> Jouw Ontruimbedrijf
        </span>
        <span className="hidden gap-4 text-xs text-slate-600 sm:flex">
          <span>Ontruimen</span>
          <span>Werkgebied</span>
          <span>Contact</span>
        </span>
      </div>
      {/* Hero met foto en de knop "Prijsindicatie in 5 min" */}
      <div className="relative h-72 sm:h-80">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/voorbeeldwoningen/appartement/woonkamer.jpg" alt="Een woonkamer die ontruimd moet worden." className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-linear-to-r from-slate-900/75 via-slate-900/40 to-transparent" />
        <div className="absolute top-14 left-5 max-w-[12rem] text-white sm:top-20 sm:max-w-[14rem]">
          <p className="text-lg leading-tight font-bold sm:text-xl">Woning ontruimen zonder zorgen</p>
          <p className="mt-1 text-xs text-white/80">Al 15 jaar jouw ontruimer in de regio.</p>
          <span className="relative mt-3 inline-block">
            <span
              className={`inline-block rounded-xl bg-brand-600 px-3.5 py-2 text-center shadow transition ${
                clicking ? "scale-95 ring-4 ring-white/40" : ""
              }`}
            >
              <span className="block text-xs font-semibold">Gratis AI-prijsindicatie</span>
            </span>
            {/* Vinger: staat al op de site, zwerft even en gaat dan naar de knop */}
            <Pointer
              aria-hidden="true"
              className="absolute top-1/2 left-2/3 size-7 fill-white text-slate-900 drop-shadow-md transition-transform duration-900 ease-in-out"
              style={{ transform: pointer }}
            />
          </span>
        </div>

        {/* De echte pop-up (embed.js) met het eerste scherm van de widget */}
        {open && (
          <div className="absolute inset-0 flex justify-center bg-slate-900/50 px-6 py-3 backdrop-blur-[4px] animate-in fade-in duration-300">
            <div className="relative flex h-full w-[13.5rem] flex-col rounded-2xl bg-white px-4 pt-3 pb-3 text-slate-900 shadow-2xl animate-in zoom-in-95 duration-300">
              <span className="absolute -top-2.5 -right-2.5 flex size-6 items-center justify-center rounded-full bg-slate-900 text-white shadow">
                <X className="size-3.5" />
              </span>
              <div className="flex items-center">
                <ArrowLeft className="size-4 rounded-full text-slate-700" />
                <span className="flex-1 pr-4 text-center text-[11px] font-bold">Jouw Ontruimbedrijf</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-[9px] text-slate-500">
                Stap 1 van 5
                <span className="flex gap-1">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <span key={i} className={`size-1.5 rounded-full ${i === 0 ? "bg-brand-600" : "bg-slate-200"}`} />
                  ))}
                </span>
              </div>
              <p className="mt-3 text-center text-sm leading-tight font-bold">
                Welke <span className="text-brand-600">ruimte</span> begin je?
              </p>
              <p className="mx-auto mt-1 max-w-[13rem] text-center text-[9px] leading-snug text-slate-500">
                Tik op een ruimte en maak een paar foto&apos;s. Daarna de volgende.
              </p>
              <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                {[
                  { Icon: Sofa, label: "Woonkamer" },
                  { Icon: Utensils, label: "Keuken" },
                  { Icon: Bed, label: "Slaapkamer" },
                  { Icon: Bath, label: "Badkamer" },
                  { Icon: Table, label: "Eetkamer" },
                  { Icon: Briefcase, label: "Kantoor" },
                ].map((o) => (
                  <div key={o.label} className="flex flex-col items-center gap-0.5 rounded-lg border border-slate-200 px-0.5 py-2">
                    <o.Icon className="size-4 text-slate-500" />
                    <span className="text-[8px] font-medium">{o.label}</span>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-[8px] text-slate-500">0 / 14 foto&apos;s</p>
              <span className="mt-auto flex items-center justify-center gap-1 rounded-full bg-brand-600 py-2 text-[11px] font-semibold text-white">
                <Sparkles className="size-3" /> Start AI-analyse
              </span>
            </div>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
