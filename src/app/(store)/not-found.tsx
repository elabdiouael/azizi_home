import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x flex flex-col items-center py-28 text-center">
      <p className="font-display text-[8rem] leading-none text-sand">404</p>
      <h1 className="mt-4 font-display text-4xl font-medium">Page introuvable</h1>
      <p className="mt-3 text-ink-soft">Cette page n&apos;existe pas ou a été déplacée.</p>
      <Link href="/boutique" className="btn btn-primary mt-8">Découvrir la boutique</Link>
    </div>
  );
}
