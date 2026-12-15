"use client";

import { useActionState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { sendContactMessage } from "@/app/actions/order";
import { useStore } from "./store-provider";

export function ContactForm() {
  const { dict } = useStore();
  const [state, action, pending] = useActionState(sendContactMessage, null as null | { ok: boolean; error?: string });
  if (state?.ok) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl bg-white p-10 text-center ring-1 ring-ink/5">
        <CheckCircle2 className="size-10 text-emerald-600" />
        <p className="font-medium">{dict.messageSent}</p>
      </div>
    );
  }
  return (
    <form action={action} className="grid gap-4 rounded-3xl bg-white p-6 ring-1 ring-ink/5 sm:grid-cols-2 md:p-8">
      <label className="sm:col-span-2">
        <span className="mb-1.5 block text-sm font-medium">{dict.fullName} *</span>
        <input name="name" required className="field" />
      </label>
      <label>
        <span className="mb-1.5 block text-sm font-medium">{dict.phone}</span>
        <input name="phone" type="tel" dir="ltr" className="field rtl:text-right" />
      </label>
      <label>
        <span className="mb-1.5 block text-sm font-medium">E-mail</span>
        <input name="email" type="email" className="field" />
      </label>
      <label className="sm:col-span-2">
        <span className="mb-1.5 block text-sm font-medium">{dict.message} *</span>
        <textarea name="message" required rows={5} className="field" />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {state?.error && <p className="text-sm text-rose-600 sm:col-span-2">{state.error}</p>}
      <button disabled={pending} className="btn btn-primary sm:col-span-2">
        {pending && <Loader2 className="size-4 animate-spin" />} {dict.send}
      </button>
    </form>
  );
}
