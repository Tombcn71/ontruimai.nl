"use client";

import { Check, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CopyBlock } from "@/app/_components/copy-block";
import { whatsappAction } from "../../actions";

/** Het openingsbericht. Openen of kopiëren wordt in het CRM bijgehouden. */
export function WhatsappMessages({
  id,
  waNumber,
  text,
  replied,
}: {
  id: string;
  waNumber: string | null;
  text: string;
  replied: boolean;
}) {
  const mark = () => void whatsappAction(id, "opening");
  return (
    <>
      <div className="space-y-2 rounded-lg border p-3">
        <p className="text-sm font-medium">Opening</p>
        {waNumber && (
          <Button asChild size="sm" className="bg-emerald-600 hover:bg-emerald-700">
            <a href={`https://wa.me/${waNumber}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener" onClick={mark}>
              <MessageCircle /> Open WhatsApp
            </a>
          </Button>
        )}
        <CopyBlock multiline code={text} onCopy={mark} />
      </div>
      {replied ? (
        <p className="flex items-center gap-1.5 text-sm text-emerald-700">
          <Check className="size-4" /> Heeft gereageerd
        </p>
      ) : (
        <Button variant="outline" size="sm" onClick={() => void whatsappAction(id, "replied")}>
          <Check /> Heeft gereageerd
        </Button>
      )}
    </>
  );
}
