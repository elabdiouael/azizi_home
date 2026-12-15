import type { OrderStatus } from "@/db/schema";
import { STATUS_META } from "@/lib/order-status";

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-stone">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  const m = STATUS_META[status];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${m.tone}`}>
      {m.label}
    </span>
  );
}

export const abtn =
  "inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition disabled:opacity-50 cursor-pointer";
export const abtnPrimary = `${abtn} bg-ink text-white hover:bg-clay`;
export const abtnGhost = `${abtn} border border-stone-200 bg-white hover:bg-stone-50`;
export const abtnDanger = `${abtn} border border-rose-200 bg-white text-rose-600 hover:bg-rose-50`;

export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="px-6 py-16 text-center text-sm text-stone">{children}</div>;
}
