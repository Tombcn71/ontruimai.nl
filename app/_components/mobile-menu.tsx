"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const LINKS = [
  { href: "#voordelen", label: "Wat win je" },
  { href: "#prijzen", label: "Wat kost het" },
  { href: "#zo-werkt-het", label: "Hoe werkt het" },
];

/** Hamburgermenu op mobiel: de ankers van de homepage en Inloggen. */
export function MobileMenu() {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Menu sluiten" : "Menu openen"}
        aria-expanded={open}
        className="-mr-2 flex size-10 items-center justify-center rounded-lg hover:bg-muted"
      >
        {open ? <X className="size-6" /> : <Menu className="size-6" />}
      </button>

      {open && (
        <nav className="absolute inset-x-0 top-16 z-40 border-b bg-background px-6 py-2 shadow-lg">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block border-b py-3.5 text-base font-medium last:border-0 hover:text-primary"
            >
              {l.label}
            </a>
          ))}
          <Link href="/inloggen" className="block py-3.5 text-base font-semibold text-primary">
            Inloggen
          </Link>
        </nav>
      )}
    </div>
  );
}
