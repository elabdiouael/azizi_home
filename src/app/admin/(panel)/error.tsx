"use client";

export default function AdminError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="admin-card p-10 text-center">
      <h1 className="text-xl font-semibold">Une erreur est survenue</h1>
      <p className="mt-2 text-sm text-stone">{error.message}</p>
      <button onClick={reset} className="mt-6 rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white">Réessayer</button>
    </div>
  );
}
