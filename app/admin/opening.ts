const hoi = (naam: string | null) => `Hoi${naam?.trim() ? ` ${naam.trim()}` : ""}`;

/** Openingsbericht voor WhatsApp. Zonder contactnaam begint het met "Hoi,". */
export const whatsappOpening = (naam: string | null) =>
  `${hoi(naam)}, ik zag dat jullie nog geen directe offerte op de website hebben. Met ontruimAI krijgt jouw klant binnen 1 minuut een prijs, op je eigen site, via foto's en AI. Collega-ontruimers beginnen er nu mee. Zal ik je een korte demo sturen?`;

/** Zelfde boodschap per mail, met onderwerp. */
export const mailOpening = (naam: string | null, bedrijf: string) => ({
  subject: `Directe offertes op de website van ${bedrijf}`,
  text: `${hoi(naam)},

Ik zag dat ${bedrijf} nog geen directe offerte op de website heeft.

Met ontruimAI krijgt jouw klant binnen 1 minuut een prijs voor zijn ontruiming, op jouw eigen website. Hij maakt een paar foto's, onze AI herkent de inboedel en berekent de prijs, en jij krijgt de offerte direct in je mailbox. Collega-ontruimers beginnen er nu mee.

Zal ik je een korte demo sturen? Antwoord gewoon op deze mail.

Groet,
Tom
ontruimAI · www.ontruimai.nl

Liever geen mail meer van mij? Antwoord "stop" en ik haal je meteen van de lijst.`,
});
