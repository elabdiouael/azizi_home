"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Link2, Loader2, Star, X } from "lucide-react";
import { SmartImage } from "@/components/smart-image";

async function uploadFiles(files: FileList | File[]): Promise<string[]> {
  const fd = new FormData();
  for (const f of Array.from(files)) fd.append("file", f);
  const res = await fetch("/api/upload", { method: "POST", body: fd });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Échec de l'envoi");
  return data.urls as string[];
}

/** Multiple images, stored as JSON in a hidden input. */
export function ImagesField({
  name,
  initial = [],
  onChange,
}: {
  name: string;
  initial?: string[];
  onChange?: (images: string[]) => void;
}) {
  const [images, setImages] = useState<string[]>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const updateImages = (updater: (prev: string[]) => string[]) => {
    const next = updater(images);
    setImages(next);
    onChange?.(next);
  };

  const add = async (files: FileList | File[]) => {
    setError(null);
    setBusy(true);
    try {
      const urls = await uploadFiles(files);
      updateImages((prev) => [...prev, ...urls].slice(0, 12));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const addUrl = () => {
    const url = prompt("Coller l'adresse (URL) de l'image :");
    if (url && /^(https?:\/\/|\/)/.test(url.trim())) {
      updateImages((p) => [...p, url.trim()].slice(0, 12));
    }
  };

  const move = (i: number, dir: -1 | 1) =>
    updateImages((prev) => {
      const next = [...prev];
      const j = i + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(images)} />
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {images.map((src, i) => (
          <div key={`${src}-${i}`} className="group relative aspect-square overflow-hidden rounded-xl border border-stone-200 bg-stone-50">
            <SmartImage src={src} alt="" label="Image" className="absolute inset-0 size-full" />
            {i === 0 && (
              <span className="absolute left-1.5 top-1.5 flex items-center gap-1 rounded-full bg-ink/80 px-2 py-0.5 text-[10px] font-bold text-white">
                <Star className="size-3" /> Principale
              </span>
            )}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-black/60 to-transparent p-1.5 opacity-0 transition group-hover:opacity-100 max-md:opacity-100">
              <div className="flex gap-1">
                <button type="button" onClick={() => move(i, -1)} className="grid size-7 place-items-center rounded-md bg-white/90 text-ink" aria-label="Avant">
                  <ArrowLeft className="size-3.5" />
                </button>
                <button type="button" onClick={() => move(i, 1)} className="grid size-7 place-items-center rounded-md bg-white/90 text-ink" aria-label="Après">
                  <ArrowRight className="size-3.5" />
                </button>
              </div>
              <button type="button" onClick={() => updateImages((p) => p.filter((_, k) => k !== i))} className="grid size-7 place-items-center rounded-md bg-white/90 text-rose-600" aria-label="Retirer">
                <X className="size-3.5" />
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => input.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            if (e.dataTransfer.files.length) add(e.dataTransfer.files);
          }}
          className={`flex aspect-square flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed text-xs font-medium transition ${
            drag ? "border-clay bg-cream text-clay" : "border-stone-300 text-stone hover:border-clay hover:text-clay"
          }`}
        >
          {busy ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
          {busy ? "Envoi…" : "Ajouter des photos"}
        </button>
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files?.length) add(e.target.files);
          e.target.value = "";
        }}
      />
      <div className="mt-2 flex items-center justify-between">
        <p className="text-xs text-stone">Glissez-déposez vos photos. La première est l&apos;image principale. JPG, PNG, WebP · 8 Mo max.</p>
        <button type="button" onClick={addUrl} className="flex items-center gap-1 text-xs font-medium text-clay hover:underline">
          <Link2 className="size-3.5" /> Par URL
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
    </div>
  );
}

/** Single image with preview. */
export function ImageField({ name, initial = "", label, aspect = "aspect-video" }: { name: string; initial?: string; label?: string; aspect?: string }) {
  const [url, setUrl] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const upload = async (files: FileList) => {
    setBusy(true);
    setError(null);
    try {
      const [u] = await uploadFiles([files[0]]);
      setUrl(u);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      {label && <span className="admin-label">{label}</span>}
      <input type="hidden" name={name} value={url} />
      <div className={`group relative ${aspect} overflow-hidden rounded-xl border border-stone-200 bg-stone-50`}>
        {url ? (
          <SmartImage src={url} alt="" label="Image" className="absolute inset-0 size-full" />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-xs text-stone">Aucune image</div>
        )}
        <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/40 opacity-0 transition group-hover:opacity-100">
          <button type="button" onClick={() => input.current?.click()} className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold">
            {busy ? "Envoi…" : url ? "Remplacer" : "Choisir"}
          </button>
          {url && (
            <button type="button" onClick={() => setUrl("")} className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-rose-600">
              Retirer
            </button>
          )}
        </div>
        {busy && <Loader2 className="absolute right-2 top-2 size-5 animate-spin text-clay" />}
      </div>
      <div className="mt-1.5 flex gap-2">
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="…ou collez une URL d'image" className="admin-input py-1.5 text-xs" />
        <button type="button" onClick={() => input.current?.click()} className="shrink-0 rounded-lg border border-stone-200 bg-white px-3 text-xs font-semibold hover:bg-stone-50">
          Envoyer
        </button>
      </div>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => e.target.files?.length && upload(e.target.files)} />
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}
