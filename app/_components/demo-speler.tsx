"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, Phone, Play, X } from "lucide-react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import { LogoMark } from "@/app/_components/logo";

const VIDEO = "/demo/ontruimai-demo.mp4";

/**
 * "Bekijk de demo": speelt de demo schermvullend af. Vlak voor het einde komt het eindscherm
 * ("Jij rijdt alleen nog naar klussen…") met "Ik wil meer weten": een schermvullende agenda
 * (Calendly) met Tom. Zonder CALENDLY_URL verwijst de knop naar registreren.
 */
export function DemoSpeler({
  calendlyUrl,
  from,
  startOpen = false,
  sluitNaar,
}: {
  calendlyUrl: string | null;
  from: string;
  /** Losse demopagina: meteen schermvullend, met een tik om te starten (geluid op een telefoon). */
  startOpen?: boolean;
  /** Waar het kruisje heen gaat als de demo de hele pagina is. */
  sluitNaar?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(startOpen);
  const [wacht, setWacht] = useState(startOpen);
  const [slot, setSlot] = useState(false);
  const [agenda, setAgenda] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && sluit();
    document.addEventListener("keydown", esc);
    const oud = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = oud;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function sluit() {
    setOpen(false);
    if (sluitNaar) router.push(sluitNaar);
  }

  function start() {
    setSlot(false);
    setAgenda(false);
    setOpen(true);
    track("Demo afspelen", { from });
  }

  return (
    <>
      {!startOpen && <button
        type="button"
        onClick={start}
        className="inline-flex h-14 items-center justify-center gap-2.5 rounded-xl border-2 border-primary bg-background px-8 text-lg font-semibold text-primary transition hover:bg-primary/5"
      >
        <Play className="size-4 fill-current" aria-hidden="true" /> Bekijk de demo
      </button>}

      {open && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-black" role="dialog" aria-modal="true" aria-label="Demo">
          <button
            type="button"
            onClick={sluit}
            aria-label="Sluiten"
            className={`absolute top-3 right-3 z-20 flex size-10 items-center justify-center rounded-full backdrop-blur ${agenda ? "bg-slate-100 text-slate-900 hover:bg-slate-200" : "bg-white/15 text-white hover:bg-white/25"}`}
          >
            <X className="size-5" />
          </button>
          <div className="flex min-h-0 flex-1 items-center justify-center">
            <video
              ref={videoRef}
              src={VIDEO}
              poster="/demo/ontruimai-demo-poster.jpg"
              autoPlay={!startOpen}
              controls={!slot && !wacht}
              playsInline
              preload="auto"
              onEnded={() => setSlot(true)}
              className="max-h-full max-w-full"
            />
          </div>

          {wacht && (
            <button
              type="button"
              aria-label="Bekijk de demo"
              onClick={() => {
                setWacht(false);
                videoRef.current?.play();
                track("Demo afspelen", { from });
              }}
              className="absolute inset-0 z-10 flex items-center justify-center bg-black/30"
            >
              <span className="flex size-20 items-center justify-center rounded-full bg-[#2563eb] text-white shadow-xl">
                <Play className="size-9 translate-x-0.5 fill-current" />
              </span>
            </button>
          )}

          {slot && !agenda && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-6 bg-slate-950/80 px-6 text-center text-white backdrop-blur-sm">
              <p className="max-w-md text-3xl font-bold text-balance sm:text-4xl">
                Jij rijdt alleen nog naar <span className="text-[#93c5fd]">klussen</span>, niet naar leads.
              </p>
              <a
                href={`https://wa.me/31684168227?text=${encodeURIComponent("Hoi Tom, ik zag de video van ontruimAI. Stuur je me het voorbeeld hoe ik binnen een paar minuten mee kan doen?")}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track("Demo WhatsApp", { from })}
                className="inline-flex items-center gap-2.5 rounded-xl bg-[#2563eb] px-7 py-4 text-lg font-semibold text-white transition hover:bg-[#1d4ed8]"
              >
                <WhatsAppIcoon className="size-6" />
                Ja, app me hoe ik meedoe
              </a>
              <button
                type="button"
                onClick={() => {
                  setSlot(false);
                  videoRef.current?.play();
                }}
                className="text-sm text-white/70 underline"
              >
                Nog een keer kijken
              </button>
            </div>
          )}

          {/* De agenda wordt al tijdens de demo onzichtbaar geladen, zodat hij er direct staat na de klik. */}
          <div
            className={agenda ? "absolute inset-0 z-10 overflow-y-auto bg-slate-50 text-slate-900" : "pointer-events-none absolute inset-0 overflow-hidden opacity-0"}
            aria-hidden={!agenda}
          >
            <AgendaKaart calendlyUrl={calendlyUrl} from={from} />
          </div>
        </div>
      )}
    </>
  );
}

/** Foto, uitleg en agenda: het scherm na de demo en achter de knoppen voor een adviesgesprek. */
function AgendaKaart({ calendlyUrl, from }: { calendlyUrl: string | null; from: string }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8">
      <div className="overflow-hidden rounded-2xl border-2 border-[#2563eb]/30 bg-white shadow-lg">
        <div className="flex justify-center border-b py-6">
          <span className="flex items-center gap-1.5 text-lg font-bold tracking-tight">
            <LogoMark className="mt-[-0.12em] h-[1.3em] w-[1.3em] shrink-0 text-[#2563eb]" />
            <span>ontruim<span className="text-[#2563eb]">AI</span></span>
          </span>
        </div>
        <div className="flex flex-col items-center px-5 pt-8 pb-4 text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/tom.jpg" alt="Tom" className="size-24 rounded-full object-cover ring-4 ring-[#2563eb]/10" />
          <p className="mt-3 font-semibold text-slate-500">Tom</p>
          <p className="mt-1 text-2xl font-bold sm:text-3xl">Kennismaking van 10 minuten</p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-semibold text-slate-500">
            <span className="inline-flex items-center gap-2"><Clock className="size-5" aria-hidden="true" /> 10 min</span>
            <span className="inline-flex items-center gap-2"><Phone className="size-5" aria-hidden="true" /> Telefoongesprek</span>
          </div>
          <p className="mt-5 w-full max-w-md text-left text-slate-700">
            In 10 minuten vertel ik hoe de knop op je website komt, hoe je je prijzen instelt en hoe je klanten
            direct een offerte krijgen. Dit kan ook &apos;s avonds en in het weekend.
          </p>
        </div>
        {calendlyUrl ? (
          <div className="border-t px-2 pt-6">
            <p className="text-center text-xl font-bold">Kies een datum en tijd</p>
            <CalendlyInline url={calendlyUrl} from={from} />
          </div>
        ) : (
          <p className="border-t py-6 text-center">
            <Link href="/registreren" className="font-semibold text-[#2563eb] underline">Probeer gratis</Link>
          </p>
        )}
      </div>
    </div>
  );
}

const OPEN_AGENDA = "open-agenda";

/** Knop die het agendascherm van de pagina opent (zet <AgendaScherm> één keer op die pagina). */
export function AgendaKnop({ from, className, children }: { from: string; className?: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => {
        track("Demo inplannen", { from });
        window.dispatchEvent(new Event(OPEN_AGENDA));
      }}
      className={className}
    >
      {children}
    </button>
  );
}

/** Schermvullende agenda. Laadt meteen onzichtbaar mee, zodat hij er direct staat na de klik. */
export function AgendaScherm({ calendlyUrl, from }: { calendlyUrl: string | null; from: string }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const toon = () => setOpen(true);
    window.addEventListener(OPEN_AGENDA, toon);
    return () => window.removeEventListener(OPEN_AGENDA, toon);
  }, []);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", esc);
    const oud = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = oud;
    };
  }, [open]);

  return (
    <div
      className={open ? "fixed inset-0 z-[100] bg-slate-50 text-slate-900" : "pointer-events-none fixed inset-0 -z-10 overflow-hidden opacity-0"}
      role="dialog"
      aria-label="Adviesgesprek plannen"
      inert={!open}
    >
      <div className="h-full overflow-y-auto">
        <AgendaKaart calendlyUrl={calendlyUrl} from={from} />
      </div>
      <button
        type="button"
        onClick={() => setOpen(false)}
        aria-label="Sluiten"
        className="absolute top-3 right-3 flex size-10 items-center justify-center rounded-full bg-slate-100 text-slate-900 hover:bg-slate-200"
      >
        <X className="size-5" />
      </button>
    </div>
  );
}

/** Calendly direct in de pagina, zonder doorklikken. */
function CalendlyInline({ url, from }: { url: string; from: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    type CalendlyApi = { initInlineWidget: (o: { url?: string; parentElement: HTMLElement }) => void };
    const init = () => {
      if (!el.childElementCount) (window as unknown as { Calendly?: CalendlyApi }).Calendly?.initInlineWidget({ url: el.dataset.url, parentElement: el });
    };
    const src = "https://assets.calendly.com/assets/external/widget.js";
    if (!document.querySelector(`script[src="${src}"]`)) {
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = init;
      document.body.appendChild(s);
    } else {
      init();
      document.querySelector(`script[src="${src}"]`)?.addEventListener("load", init);
    }
    const op = (e: MessageEvent) => {
      if (e.origin === "https://calendly.com" && e.data?.event === "calendly.event_scheduled") track("Gesprek gepland", { from });
    };
    window.addEventListener("message", op);
    return () => window.removeEventListener("message", op);
  }, [from]);

  const sep = url.includes("?") ? "&" : "?";
  return (
    <div
      ref={ref}
      data-url={`${url}${sep}hide_event_type_details=1&hide_gdpr_banner=1&primary_color=2563eb`}
      style={{ minWidth: 320, height: 700 }}
      className="w-full"
    />
  );
}

function WhatsAppIcoon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 21.5a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.94.95-3.48-.22-.36a9.43 9.43 0 1 1 8 4.41zM12.05 2a10.4 10.4 0 0 0-8.9 15.76L2 22l4.35-1.14A10.4 10.4 0 1 0 12.05 2z" />
    </svg>
  );
}
