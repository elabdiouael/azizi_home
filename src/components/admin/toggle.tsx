"use client";

export function ActiveToggleBase({ active, onToggle }: { active: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      role="switch"
      aria-checked={active}
      className={`relative h-5 w-9 rounded-full transition ${active ? "bg-emerald-500" : "bg-stone-300"}`}
    >
      <span className={`absolute top-0.5 size-4 rounded-full bg-white shadow transition-all ${active ? "left-[18px]" : "left-0.5"}`} />
    </button>
  );
}
