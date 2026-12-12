import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isProtectedRoute = createRouteMatcher(["/dashboard(.*)", "/organisatie(.*)"]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    // Sla Next.js internals, statische bestanden én de publieke widget over.
    // De widget (`/widget/*` + `/api/widget/*`) draait cross-origin in een <iframe>
    // op klantsites; Clerk's handshake-redirect zou daar in een loop belanden.
    "/((?!_next|widget(?:/|$)|api/widget(?:/|$)|api/stripe(?:/|$)|api/cron(?:/|$)|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|mp4|webm|mov)).*)",
    // Draai altijd voor de overige API-routes (niet de Stripe-webhook en de cron: die hebben geen sessie).
    "/api/((?!widget|stripe|cron).*)",
  ],
};
