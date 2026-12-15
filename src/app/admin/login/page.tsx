import { redirect } from "next/navigation";
import { getAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { LoginForm } from "@/components/admin/login-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Connexion admin", robots: { index: false } };

export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin");
  const s = await getSettings();
  return (
    <div dir="ltr" className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-ink lg:block">
        {s.heroImage && <img src={s.heroImage} alt="" className="absolute inset-0 size-full object-cover opacity-50" />}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
        <div className="absolute bottom-0 p-12 text-cream">
          <p className="font-display text-5xl" style={{ fontFamily: "var(--font-serif)" }}>{s.storeName}</p>
          <p className="mt-2 text-cream/70">Espace d&apos;administration</p>
        </div>
      </div>
      <div className="flex items-center justify-center bg-cream p-6">
        <div className="w-full max-w-sm">
          <h1 className="text-2xl font-bold">Connexion</h1>
          <p className="mt-1 text-sm text-stone">Accédez au tableau de bord de {s.storeName}.</p>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
