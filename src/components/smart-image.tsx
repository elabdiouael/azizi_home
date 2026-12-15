"use client";

import { useEffect, useRef, useState } from "react";
import { ImageOff } from "lucide-react";

/** <img> with an elegant fallback when the URL is missing or fails to load. */
export function SmartImage({
  src,
  alt,
  className = "",
  label,
  loading = "lazy",
}: {
  src?: string | null;
  alt: string;
  className?: string;
  label?: string;
  loading?: "lazy" | "eager";
}) {
  const [failed, setFailed] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    // the image may have failed before hydration attached onError
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setFailed(true);
  }, [src]);
  if (!src || failed) {
    const initials = (label ?? alt)
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("");
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-linen via-sand/70 to-linen text-stone ${className}`}
      >
        {initials ? (
          <span className="font-display text-4xl text-ink-soft/60">{initials}</span>
        ) : (
          <ImageOff className="size-6" />
        )}
      </div>
    );
  }
  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
