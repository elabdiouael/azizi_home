import { desc } from "drizzle-orm";
import { Mail, Phone } from "lucide-react";
import { db, schema } from "@/db";
import { formatDate } from "@/lib/format";
import { Empty, PageHeader } from "@/components/admin/ui";
import { MessageActions } from "@/components/admin/message-actions";
import { WhatsAppIcon } from "@/components/icons";

export default async function MessagesPage() {
  const rows = await db.select().from(schema.messages).orderBy(desc(schema.messages.createdAt));
  return (
    <>
      <PageHeader title="Messages" subtitle="Messages reçus via le formulaire de contact." />
      {rows.length === 0 ? (
        <div className="admin-card"><Empty>Aucun message pour le moment.</Empty></div>
      ) : (
        <div className="space-y-3">
          {rows.map((m) => {
            const intl = m.phone ? (m.phone.replace(/\D/g, "").startsWith("0") ? `212${m.phone.replace(/\D/g, "").slice(1)}` : m.phone.replace(/\D/g, "")) : "";
            return (
              <div key={m.id} className={`admin-card p-5 ${m.read ? "" : "border-l-4 border-l-clay"}`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">
                      {m.name} {!m.read && <span className="ml-1 rounded-full bg-clay px-2 py-0.5 text-[10px] font-bold uppercase text-white">Nouveau</span>}
                    </p>
                    <div className="mt-1 flex flex-wrap gap-4 text-xs text-stone">
                      <span>{formatDate(m.createdAt, true)}</span>
                      {m.phone && <a href={`tel:${m.phone}`} className="flex items-center gap-1 hover:text-ink"><Phone className="size-3" /> {m.phone}</a>}
                      {m.email && <a href={`mailto:${m.email}`} className="flex items-center gap-1 hover:text-ink"><Mail className="size-3" /> {m.email}</a>}
                      {intl && <a href={`https://wa.me/${intl}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-[#1a9e4b]"><WhatsAppIcon className="size-3" /> WhatsApp</a>}
                    </div>
                  </div>
                  <MessageActions id={m.id} read={m.read} />
                </div>
                <p className="mt-3 whitespace-pre-line text-sm text-ink-soft">{m.message}</p>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
