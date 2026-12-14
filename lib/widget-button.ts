const SPARKLES =
  '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/></svg>';

export const BUTTON_LABEL = "Gratis prijsindicatie";

/** Kleur uit het bedrijfsprofiel, alleen een geldige hex; anders ontruimAI-blauw. */
export function buttonColor(color: string | null | undefined): string {
  return color && /^#[0-9a-f]{6}$/i.test(color) ? color : "#2563eb";
}

/**
 * Kant-en-klare knop om op een website te plakken: één <a>, alles inline (geen script, geen css-bestand),
 * met sparkles-icoon. Opent het widget op ontruimAI.
 */
export function widgetButtonHtml(link: string, color?: string | null): string {
  const bg = buttonColor(color);
  return `<a href="${link}" style="display:inline-flex;align-items:center;gap:8px;background:${bg};color:#ffffff;padding:14px 26px;border-radius:999px;font:600 16px/1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;text-decoration:none">${SPARKLES}${BUTTON_LABEL}</a>`;
}
