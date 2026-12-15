import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { getSettings } from "@/lib/settings";
import { PageHeader, abtnGhost } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/settings-form";
import { Bilingual, Section, Text } from "@/components/admin/fields";
import { ImageField } from "@/components/admin/image-uploader";

export default async function ContentPage() {
  const s = await getSettings();
  return (
    <>
      <PageHeader
        title="Contenu du site"
        subtitle="Modifiez les textes et images de la page d'accueil, en français et en arabe."
        actions={<Link href="/" target="_blank" className={abtnGhost}><ExternalLink className="size-4" /> Voir le site</Link>}
      />
      <SettingsForm>
        <Section title="Identité" desc="Nom et logo affichés dans l'en-tête.">
          <Text s={s} k="storeName" label="Nom de la boutique" />
          <div className="max-w-xs">
            <ImageField name="logoUrl" initial={s.logoUrl} label="Logo (optionnel — sinon le nom est affiché)" aspect="aspect-[3/1]" />
          </div>
        </Section>
        <Section title="Bandeau d'annonce" desc="La barre noire tout en haut du site. Laissez vide pour la masquer.">
          <Bilingual s={s} k="announcement" label="Texte" />
        </Section>
        <Section title="Bannière principale" desc="Le grand visuel en haut de la page d'accueil.">
          <Bilingual s={s} k="heroEyebrow" label="Petit titre" />
          <Bilingual s={s} k="heroTitle" label="Titre" />
          <Bilingual s={s} k="heroSubtitle" label="Sous-titre" area />
          <div className="max-w-sm">
            <ImageField name="heroImage" initial={s.heroImage} label="Image (format portrait conseillé)" aspect="aspect-[4/5]" />
          </div>
        </Section>
        <Section title="Bloc promotion" desc="Mettez en avant une offre. Laissez le titre vide pour masquer le bloc.">
          <Bilingual s={s} k="promoTitle" label="Titre" />
          <Bilingual s={s} k="promoText" label="Texte" area />
          <Text s={s} k="promoLink" label="Lien du bouton" placeholder="/boutique?promo=1" hint="Ex : /boutique?cat=canapes ou /produit/mon-produit" />
          <div className="max-w-md">
            <ImageField name="promoImage" initial={s.promoImage} label="Image" />
          </div>
        </Section>
        <Section title="À propos" desc="Présentation affichée sur l'accueil et la page « À propos ».">
          <Bilingual s={s} k="aboutTitle" label="Titre" />
          <Bilingual s={s} k="aboutText" label="Texte" area />
          <div className="max-w-sm">
            <ImageField name="aboutImage" initial={s.aboutImage} label="Image" aspect="aspect-square" />
          </div>
        </Section>
      </SettingsForm>
    </>
  );
}
