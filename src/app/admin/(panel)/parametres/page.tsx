import { asc } from "drizzle-orm";
import { db, schema } from "@/db";
import { getSettings } from "@/lib/settings";
import { requireAdmin } from "@/lib/auth";
import { PageHeader } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/settings-form";
import { Bilingual, Section, Text } from "@/components/admin/fields";
import { AccountForms, AdminsManager } from "@/components/admin/account-forms";

export default async function SettingsPage() {
  const [s, me, admins] = await Promise.all([
    getSettings(),
    requireAdmin(),
    db.select({ id: schema.admins.id, name: schema.admins.name, email: schema.admins.email }).from(schema.admins).orderBy(asc(schema.admins.id)),
  ]);
  return (
    <>
      <PageHeader title="Paramètres" subtitle="Coordonnées, livraison et accès administrateur." />
      <SettingsForm>
        <Section title="Coordonnées" desc="Affichées dans le pied de page, la page contact et les bons de livraison.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Text s={s} k="phone" label="Téléphone" />
            <Text s={s} k="whatsapp" label="Numéro WhatsApp" hint="Format international sans + (ex : 2126XXXXXXXX)" />
            <Text s={s} k="email" label="E-mail" type="email" />
            <Text s={s} k="openingHours" label="Horaires" />
            <Text s={s} k="address" label="Adresse du showroom" />
            <Text s={s} k="city" label="Ville" />
          </div>
          <Text s={s} k="showroomMapUrl" label="Lien d'intégration Google Maps (optionnel)" hint="Google Maps → Partager → Intégrer une carte → copiez l'URL du src." />
        </Section>
        <Section title="Réseaux sociaux">
          <Text s={s} k="instagram" label="Instagram" placeholder="https://www.instagram.com/…" />
          <Text s={s} k="facebook" label="Facebook" placeholder="https://facebook.com/…" />
          <Text s={s} k="tiktok" label="TikTok" placeholder="https://tiktok.com/@…" />
        </Section>
        <Section title="Livraison" desc="Calcul automatique des frais au moment de la commande.">
          <div className="grid gap-4 sm:grid-cols-2">
            <Text s={s} k="shippingFee" label="Frais de livraison (DH)" type="number" />
            <Text s={s} k="freeShippingThreshold" label="Livraison offerte dès (DH)" type="number" hint="0 = jamais offerte" />
          </div>
          <Bilingual s={s} k="deliveryDelay" label="Délai de livraison" />
        </Section>
      </SettingsForm>

      <div className="mt-6 space-y-4">
        <AccountForms me={me} />
        <AdminsManager admins={admins} meId={me.id} />
      </div>
    </>
  );
}
