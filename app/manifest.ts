import type { MetadataRoute } from "next";

/** Maakt ontruimAI installeerbaar op het startscherm; opent direct in het dashboard. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ontruimAI",
    short_name: "ontruimAI",
    description: "AI-offertes voor verhuizers: scannen, aanvragen en offertes.",
    id: "/dashboard",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#2563eb",
    lang: "nl",
    icons: [
      { src: "/app-icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/app-icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/app-icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Boekingen", url: "/dashboard/leads" },
    ],
  };
}
