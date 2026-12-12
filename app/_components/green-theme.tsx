/**
 * Marketplace-groen (zoals de homepage): primaire kleur, focusring, sidebar en de
 * brand-kleuren (logo, badges). Ook Clerk (inloggen/registreren) leest deze variabelen.
 */
export const GROEN_THEMA = `
:root {
  --primary: #2563eb; --ring: #2563eb;
  --sidebar-primary: #2563eb; --sidebar-ring: #2563eb;
  --sidebar-accent: #eff6ff; --sidebar-accent-foreground: #1d4ed8;
  --brand-50: #eff6ff; --brand-100: #dbeafe;
  --brand-600: #2563eb; --brand-700: #1d4ed8;
}
.dark {
  --primary: #93c5fd; --primary-foreground: #0b1220; --ring: #93c5fd;
  --sidebar-primary: #93c5fd; --sidebar-primary-foreground: #0b1220;
  --sidebar-accent: #172554; --sidebar-accent-foreground: #bfdbfe;
}`;

export function GreenTheme() {
  return <style>{GROEN_THEMA}</style>;
}

/** Achtergrond van de inlog-/registratiepagina's: lichtgroen naar wit, zoals de homepage. */
export const AUTH_BG = "bg-linear-to-b from-[#eff6ff] to-background";
