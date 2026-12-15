const hoi = (naam: string | null) => `Hoi${naam?.trim() ? ` ${naam.trim()}` : ""}`;

/** Openingsbericht voor WhatsApp. Zonder contactnaam begint het met "Hoi,"; zonder plaats staat er geen plaats in. */
export const whatsappOpening = (naam: string | null, plaats?: string | null) =>
  `${hoi(naam)}, ik zag je site voor ontruimingen${plaats?.trim() ? ` in ${plaats.trim()}` : ""}. Bezoekers moeten nu nog bellen of mailen voor een prijs.

Met onze AI-knop op je eigen site uploaden klanten foto's en krijgen ze binnen 1 minuut jouw richtprijs — zodat jij alleen nog rijdt voor serieuze klussen. Zal ik je een filmpje van 45 sec sturen hoe dat werkt?

Groet, Tom van ontruimAI`;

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
