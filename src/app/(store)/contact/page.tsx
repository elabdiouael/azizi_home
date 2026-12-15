import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { InstagramIcon as Instagram } from "@/components/icons";
import { getDict } from "@/lib/lang";
import { getSettings, whatsappLink } from "@/lib/settings";
import { ContactForm } from "@/components/store/contact-form";
import { WhatsAppIcon } from "@/components/icons";

export const metadata = { title: "Contact" };

export default async function ContactPage() {
  const [{ dict }, s] = await Promise.all([getDict(), getSettings()]);
  const rows = [
    s.address && { icon: MapPin, label: `${s.address}${s.city ? `, ${s.city}` : ""}` },
    s.phone && { icon: Phone, label: s.phone, href: `tel:${s.phone.replace(/\s/g, "")}`, ltr: true },
    s.email && { icon: Mail, label: s.email, href: `mailto:${s.email}` },
    s.openingHours && { icon: Clock, label: s.openingHours },
    s.instagram && { icon: Instagram, label: "Instagram", href: s.instagram },
  ].filter(Boolean) as { icon: typeof MapPin; label: string; href?: string; ltr?: boolean }[];

  return (
    <div className="container-x pb-10 pt-12 md:pt-16">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
        <div>
          <p className="eyebrow mb-4">{dict.contact}</p>
          <h1 className="font-display text-5xl font-medium leading-[1.05] md:text-6xl">{dict.contactTitle}</h1>
          <p className="mt-5 max-w-md text-lg text-ink-soft">{dict.contactSub}</p>
          <ul className="mt-10 space-y-5">
            {rows.map((r) => (
              <li key={r.label} className="flex items-center gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-linen text-clay">
                  <r.icon className="size-5" />
                </span>
                {r.href ? (
                  <a href={r.href} target={r.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" dir={r.ltr ? "ltr" : undefined} className="hover:text-clay">
                    {r.label}
                  </a>
                ) : (
                  <span>{r.label}</span>
                )}
              </li>
            ))}
          </ul>
          {s.whatsapp && (
            <a href={whatsappLink(s.whatsapp)} target="_blank" rel="noreferrer" className="btn mt-10 bg-[#25D366] text-white hover:bg-[#1ebe5b]">
              <WhatsAppIcon className="size-5" /> WhatsApp
            </a>
          )}
        </div>
        <div>
          <ContactForm />
          {s.showroomMapUrl && (
            <iframe src={s.showroomMapUrl} className="mt-6 h-72 w-full rounded-3xl border-0" loading="lazy" title="Map" />
          )}
        </div>
      </div>
    </div>
  );
}
