import { siShopify, siSquarespace, siWebflow, siWix, siWordpress } from "simple-icons";

type Platform = { naam: string; icon: { hex: string; path: string }; woordmerk?: boolean };

const PLATFORMS: Platform[] = [
  { naam: "WordPress", icon: siWordpress },
  { naam: "Wix", icon: siWix, woordmerk: true },
  { naam: "Squarespace", icon: siSquarespace },
  { naam: "Shopify", icon: siShopify },
  { naam: "Webflow", icon: siWebflow },
];

function Kaart({ naam, icon, woordmerk }: Platform) {
  return (
    <li className="flex shrink-0 items-center gap-3 rounded-2xl border bg-white px-7 py-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <svg
        viewBox="0 0 24 24"
        role="img"
        aria-label={naam}
        className={woordmerk ? "h-9 w-28" : "size-8"}
        fill={`#${icon.hex}`}
      >
        <path d={icon.path} />
      </svg>
      {!woordmerk && <span className="text-lg font-bold tracking-tight text-slate-900">{naam}</span>}
    </li>
  );
}

/** Rij met de bekendste websitebouwers, rustig doorlopend; stilstaand bij weinig beweging. */
export function PlatformLogos() {
  return (
    <section className="overflow-hidden border-t bg-white py-14">
      <style>{`
        @keyframes platform-scroll { from { transform: translateX(0) } to { transform: translateX(-50%) } }
        .platform-track { animation: platform-scroll 28s linear infinite; }
        .platform-wrap:hover .platform-track { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) { .platform-track { animation: none; flex-wrap: wrap; justify-content: center; } }
      `}</style>
      <div className="mx-auto max-w-3xl px-6 text-center">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          Past op de website die je <span className="text-primary">al hebt.</span>
        </h2>
        <p className="mt-3 text-lg text-muted-foreground">WordPress, Wix, Squarespace, Shopify en meer.</p>
      </div>
      <div
        className="platform-wrap mt-10"
        style={{ maskImage: "linear-gradient(to right, transparent, black 12%, black 88%, transparent)" }}
      >
        <ul className="platform-track flex w-max gap-5 px-3">
          {[...PLATFORMS, ...PLATFORMS].map((p, i) => (
            <Kaart key={`${p.naam}-${i}`} {...p} />
          ))}
        </ul>
      </div>
    </section>
  );
}
