import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { newOrdersCount, unreadMessagesCount } from "@/lib/admin-data";
import { AdminSidebar } from "@/components/admin/sidebar";

export const dynamic = "force-dynamic";
export const metadata = { title: "Administration", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const [settings, orders, messages] = await Promise.all([getSettings(), newOrdersCount(), unreadMessagesCount()]);
  return (
    <div dir="ltr" lang="fr" className="min-h-dvh bg-[#f6f4f0] font-[family-name:var(--font-body)] text-ink">
      <AdminSidebar storeName={settings.storeName} admin={admin} badges={{ orders, messages }} />
      <div className="lg:pl-64">
        <div className="mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-8">{children}</div>
      </div>
    </div>
  );
}
