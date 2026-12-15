"use client";

import { useActionState, useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { addAdmin, changePassword, removeAdmin, updateProfile, type ActionState } from "@/app/actions/admin";
import { abtnPrimary } from "./ui";

function Feedback({ state }: { state: ActionState }) {
  if (state?.error) return <span className="text-sm text-rose-600">{state.error}</span>;
  if (state?.message) return <span className="text-sm text-emerald-600">{state.message}</span>;
  return null;
}

export function AccountForms({ me }: { me: { name: string; email: string } }) {
  const [p, profileAction, pp] = useActionState<ActionState, FormData>(updateProfile, null);
  const [w, pwdAction, pw] = useActionState<ActionState, FormData>(changePassword, null);
  return (
    <section className="admin-card grid gap-6 p-5 md:grid-cols-[220px_1fr] md:p-6">
      <div>
        <h2 className="font-semibold">Mon compte</h2>
        <p className="mt-1 text-sm text-stone">Changez votre e-mail de connexion et votre mot de passe.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <form action={profileAction} className="space-y-3">
          <label className="block"><span className="admin-label">Nom</span><input name="name" defaultValue={me.name} className="admin-input" /></label>
          <label className="block"><span className="admin-label">E-mail</span><input name="email" type="email" defaultValue={me.email} className="admin-input" /></label>
          <div className="flex items-center gap-3">
            <button disabled={pp} className={abtnPrimary}>{pp && <Loader2 className="size-4 animate-spin" />} Mettre à jour</button>
            <Feedback state={p} />
          </div>
        </form>
        <form action={pwdAction} className="space-y-3">
          <label className="block"><span className="admin-label">Mot de passe actuel</span><input name="current" type="password" required autoComplete="current-password" className="admin-input" /></label>
          <label className="block"><span className="admin-label">Nouveau mot de passe (8 caractères min.)</span><input name="next" type="password" required minLength={8} autoComplete="new-password" className="admin-input" /></label>
          <div className="flex items-center gap-3">
            <button disabled={pw} className={abtnPrimary}>{pw && <Loader2 className="size-4 animate-spin" />} Changer</button>
            <Feedback state={w} />
          </div>
        </form>
      </div>
    </section>
  );
}

export function AdminsManager({ admins, meId }: { admins: { id: number; name: string; email: string }[]; meId: number }) {
  const [state, action, pending] = useActionState<ActionState, FormData>(addAdmin, null);
  const [removing, start] = useTransition();
  return (
    <section className="admin-card grid gap-6 p-5 md:grid-cols-[220px_1fr] md:p-6">
      <div>
        <h2 className="font-semibold">Équipe</h2>
        <p className="mt-1 text-sm text-stone">Personnes ayant accès à l&apos;administration.</p>
      </div>
      <div className="space-y-5">
        <ul className={`divide-y divide-stone-100 rounded-lg border border-stone-200 ${removing ? "opacity-50" : ""}`}>
          {admins.map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
              <span><b>{a.name}</b> <span className="text-stone">· {a.email}</span> {a.id === meId && <span className="text-xs text-clay">(vous)</span>}</span>
              {a.id !== meId && (
                <button onClick={() => confirm(`Retirer l'accès de ${a.name} ?`) && start(() => removeAdmin(a.id))} className="text-stone hover:text-rose-600" aria-label="Retirer">
                  <Trash2 className="size-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
        <form action={action} className="grid gap-3 sm:grid-cols-3">
          <input name="name" placeholder="Nom" required className="admin-input" />
          <input name="email" type="email" placeholder="E-mail" required className="admin-input" />
          <input name="password" type="password" placeholder="Mot de passe" required minLength={8} className="admin-input" />
          <div className="flex items-center gap-3 sm:col-span-3">
            <button disabled={pending} className={abtnPrimary}>{pending && <Loader2 className="size-4 animate-spin" />} Ajouter un administrateur</button>
            <Feedback state={state} />
          </div>
        </form>
      </div>
    </section>
  );
}
