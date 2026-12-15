"use client";

import { useTransition } from "react";
import { MailCheck, MailOpen, Trash2 } from "lucide-react";
import { deleteMessage, markMessage } from "@/app/actions/admin";

export function MessageActions({ id, read }: { id: number; read: boolean }) {
  const [pending, start] = useTransition();
  const btn = "grid size-8 place-items-center rounded-md text-stone hover:bg-stone-100 hover:text-ink";
  return (
    <div className={`flex gap-1 ${pending ? "opacity-50" : ""}`}>
      <button onClick={() => start(() => markMessage(id, !read))} className={btn} title={read ? "Marquer non lu" : "Marquer comme lu"}>
        {read ? <MailOpen className="size-4" /> : <MailCheck className="size-4" />}
      </button>
      <button onClick={() => confirm("Supprimer ce message ?") && start(() => deleteMessage(id))} className={`${btn} hover:text-rose-600`} title="Supprimer">
        <Trash2 className="size-4" />
      </button>
    </div>
  );
}
