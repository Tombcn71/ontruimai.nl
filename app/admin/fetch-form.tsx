"use client";

import { useActionState } from "react";
import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fetchProspectsAction, type FetchState } from "./actions";

const initial: FetchState = { status: "idle" };

export function FetchForm() {
  const [state, action, pending] = useActionState(fetchProspectsAction, initial);
  return (
    <form action={action} className="space-y-3">
      <div className="flex gap-2">
        <Input name="city" placeholder="Stad, bijv. Utrecht" required className="max-w-xs" />
        <Button type="submit" disabled={pending}>
          <MapPin /> {pending ? "Zoeken…" : "Haal ontruimers op"}
        </Button>
      </div>
      {state.message && (
        <p className={state.status === "error" ? "text-sm text-destructive" : "text-sm text-emerald-600"}>
          {state.message}
        </p>
      )}
    </form>
  );
}
