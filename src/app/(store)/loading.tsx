export default function Loading() {
  return (
    <div className="container-x py-16">
      <div className="h-12 w-64 animate-pulse rounded-xl bg-linen" />
      <div className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-linen" />
        ))}
      </div>
    </div>
  );
}
