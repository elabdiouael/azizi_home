import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center p-6 text-center">
      <p className="font-display text-[8rem] leading-none text-sand">404</p>
      <h1 className="mt-4 text-2xl font-semibold">Page introuvable</h1>
      <Link href="/" className="btn btn-primary mt-8">Retour à l&apos;accueil</Link>
    </div>
  );
}
