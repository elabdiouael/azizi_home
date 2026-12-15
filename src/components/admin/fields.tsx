import type { StoreSettings } from "@/lib/settings";

type S = StoreSettings;

export function Section({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <section className="admin-card grid gap-6 p-5 md:grid-cols-[220px_1fr] md:p-6">
      <div>
        <h2 className="font-semibold">{title}</h2>
        {desc && <p className="mt-1 text-sm text-stone">{desc}</p>}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function Text({ s, k, label, placeholder, type = "text", hint }: { s: S; k: keyof S; label: string; placeholder?: string; type?: string; hint?: string }) {
  return (
    <label className="block">
      <span className="admin-label">{label}</span>
      <input name={k} type={type} defaultValue={String(s[k] ?? "")} placeholder={placeholder} className="admin-input" />
      {hint && <span className="mt-1 block text-xs text-stone">{hint}</span>}
    </label>
  );
}

/** French + Arabic side by side. */
export function Bilingual({ s, k, label, area }: { s: S; k: keyof S & string; label: string; area?: boolean }) {
  const ar = `${k}Ar` as keyof S;
  const Cmp = area ? "textarea" : "input";
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="block">
        <span className="admin-label">{label} <span className="font-normal text-stone">· FR</span></span>
        <Cmp name={k} defaultValue={String(s[k] ?? "")} rows={area ? 4 : undefined} className="admin-input" />
      </label>
      <label className="block" dir="rtl">
        <span className="admin-label">{label} <span className="font-normal text-stone">· AR</span></span>
        <Cmp name={ar} defaultValue={String(s[ar] ?? "")} rows={area ? 4 : undefined} className="admin-input" />
      </label>
    </div>
  );
}
