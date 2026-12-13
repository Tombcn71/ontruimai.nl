"use client";

import { useState, useTransition } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { sendMailAction } from "./actions";

/** Eerste mail sturen (voor bedrijven zonder WhatsApp). Vraagt eerst om bevestiging. */
export function MailButton({ id, email }: { id: string; email: string }) {
  const [confirm, setConfirm] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  if (msg?.ok) return <span className="text-sm text-emerald-600">{msg.text}</span>;

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      {confirm ? (
        <>
          <span className="text-sm">Mail naar {email}?</span>
          <Button
            size="sm"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const r = await sendMailAction(id);
                setMsg({ ok: r.ok, text: r.message });
                setConfirm(false);
              })
            }
          >
            {pending ? "Versturen…" : "Ja, versturen"}
          </Button>
          <Button size="sm" variant="outline" onClick={() => setConfirm(false)}>
            Nee
          </Button>
        </>
      ) : (
        <Button size="sm" variant="outline" onClick={() => setConfirm(true)}>
          <Mail /> Mail sturen
        </Button>
      )}
      {msg && !msg.ok && <span className="text-sm text-destructive">{msg.text}</span>}
    </span>
  );
}
