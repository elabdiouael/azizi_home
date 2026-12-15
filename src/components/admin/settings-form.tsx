"use client";

import { useActionState } from "react";
import { Loader2, Check } from "lucide-react";
import { saveSettingsAction, type ActionState } from "@/app/actions/admin";
import { abtnPrimary } from "./ui";

export function SettingsForm({ children }: { children: React.ReactNode }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(saveSettingsAction, null);
  return (
    <form action={action} className="space-y-4">
      {children}
      <div className="sticky bottom-4 z-10 flex items-center gap-3 rounded-xl bg-white/90 p-3 shadow-lg ring-1 ring-stone-200 backdrop-blur">
        <button disabled={pending} className={`${abtnPrimary} px-6 py-2.5`}>
          {pending && <Loader2 className="size-4 animate-spin" />} Enregistrer
        </button>
        {state?.message && !pending && (
          <span className="flex items-center gap-1 text-sm font-medium text-emerald-600"><Check className="size-4" /> {state.message}</span>
        )}
        {state?.error && <span className="text-sm text-rose-600">{state.error}</span>}
      </div>
    </form>
  );
}
