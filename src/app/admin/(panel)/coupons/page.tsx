import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { isPast } from "@/lib/format";
import { Empty, PageHeader } from "@/components/admin/ui";
import { CouponForm, CouponRow } from "@/components/admin/coupon-manager";

export default async function CouponsPage() {
  const coupons = await db.select().from(schema.coupons).orderBy(desc(schema.coupons.createdAt));
  return (
    <>
      <PageHeader title="Codes promo" subtitle="Créez des réductions à partager sur Instagram, WhatsApp ou en boutique." />
      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <div className="admin-card overflow-hidden">
          {coupons.length === 0 ? (
            <Empty>Aucun code promo.</Empty>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-sm">
                <thead className="bg-stone-50 text-left text-xs uppercase tracking-wider text-stone">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Code</th>
                    <th className="px-3 py-3 font-semibold">Remise</th>
                    <th className="px-3 py-3 font-semibold">Min.</th>
                    <th className="px-3 py-3 font-semibold">Utilisé</th>
                    <th className="px-3 py-3 font-semibold">Expire</th>
                    <th className="px-3 py-3 font-semibold">Actif</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {coupons.map((c) => <CouponRow key={c.id} c={c} expired={isPast(c.expiresAt)} />)}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className="admin-card h-fit p-5"><CouponForm /></div>
      </div>
    </>
  );
}
