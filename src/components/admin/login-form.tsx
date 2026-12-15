"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { login } from "@/app/actions/auth";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, null as null | { error?: string });
  return (
    <form action={action} className="mt-8 space-y-4">
      <label className="block">
        <span className="admin-label">E-mail</span>
        <input name="email" type="email" required autoComplete="username" className="admin-input py-2.5" />
      </label>
      <label className="block">
        <span className="admin-label">Mot de passe</span>
        <input name="password" type="password" required autoComplete="current-password" className="admin-input py-2.5" />
      </label>
      {state?.error && <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{state.error}</p>}
      <button disabled={pending} className="flex w-full items-center justify-center gap-2 rounded-lg bg-ink py-3 text-sm font-semibold text-white hover:bg-clay disabled:opacity-60">
        {pending && <Loader2 className="size-4 animate-spin" />} Se connecter
      </button>
    </form>
  );
}
