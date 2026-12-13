"use client";

import { useEffect } from "react";

const DUUR_MS = 1400;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Langzaam en vloeiend scrollen naar ankers op de pagina (#voordelen, #prijzen…).
 * CSS scroll-behavior kan de snelheid niet instellen, daarom animeren we zelf.
 * Bij "minder beweging" springt de pagina gewoon.
 */
export function SmoothAnchors() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href^="#"]');
      const hash = a?.getAttribute("href");
      if (!hash || hash === "#") return;
      const doel = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (!doel) return;
      e.preventDefault();

      const eind = doel.getBoundingClientRect().top + window.scrollY;
      history.pushState(null, "", hash);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        window.scrollTo(0, eind);
        return;
      }

      const html = document.documentElement;
      const oud = html.style.scrollBehavior;
      html.style.scrollBehavior = "auto"; // anders vecht CSS smooth met onze animatie
      const start = window.scrollY;
      const t0 = performance.now();
      function stap(nu: number) {
        const t = Math.min(1, (nu - t0) / DUUR_MS);
        window.scrollTo(0, start + (eind - start) * easeInOutCubic(t));
        if (t < 1) requestAnimationFrame(stap);
        else html.style.scrollBehavior = oud;
      }
      requestAnimationFrame(stap);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
