"use client";

export default function StoreError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-x flex flex-col items-center py-28 text-center">
      <h1 className="font-display text-4xl font-medium">Oups, une erreur est survenue</h1>
      <p className="mt-3 text-ink-soft">Merci de réessayer dans un instant.</p>
      <button onClick={reset} className="btn btn-primary mt-8">Réessayer</button>
    </div>
  );
}
