"use client";

import { useRef, useState } from "react";
import {
  Box,
  CheckCircle2,
  Film,
  Images,
  Loader2,
  Rotate3d,
  Trash2,
  Upload,
  Wand2,
} from "lucide-react";
import { Furniture3DViewer } from "@/components/three/furniture-viewer";
import { SmartImage } from "@/components/smart-image";
import { dictionaries } from "@/lib/i18n";
import { resolveModelArchetype } from "@/lib/product-preview";
import { resolveReal3DMode } from "@/lib/three/photo-depth-engine";

async function uploadMedia(files: File[] | FileList): Promise<string[]> {
  const fd = new FormData();
  for (const f of Array.from(files)) fd.append("file", f);
  const res = await fetch("/api/upload", { method: "POST", body: fd });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Échec de l'envoi");
  return data.urls as string[];
}

/**
 * 100% browser-side video-to-360° frame extractor (zero external APIs).
 * Seeks through the product walk-around video and captures crisp JPEG frames via HTML5 Canvas.
 */
async function extractFramesFromVideo(
  videoSrc: string,
  frameCount = 12,
  onProgress?: (step: number, total: number) => void,
): Promise<File[]> {
  const video = document.createElement("video");
  if (/^https?:\/\//i.test(videoSrc)) video.crossOrigin = "anonymous";
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.src = videoSrc;

  await new Promise<void>((resolve, reject) => {
    const onLoaded = () => {
      cleanup();
      resolve();
    };
    const onErr = () => {
      cleanup();
      reject(new Error("Impossible de lire cette vidéo dans le navigateur."));
    };
    const cleanup = () => {
      video.removeEventListener("loadeddata", onLoaded);
      video.removeEventListener("error", onErr);
    };
    video.addEventListener("loadeddata", onLoaded);
    video.addEventListener("error", onErr);
    video.load();
  });

  const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
  if (duration <= 0.1) {
    throw new Error("La vidéo est trop courte pour extraire des angles 360°.");
  }

  const maxDim = 960;
  const vw = video.videoWidth || 960;
  const vh = video.videoHeight || 720;
  const scale = Math.min(1, maxDim / Math.max(vw, vh));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(320, Math.round(vw * scale));
  canvas.height = Math.max(240, Math.round(vh * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D indisponible");

  const files: File[] = [];
  for (let i = 0; i < frameCount; i++) {
    onProgress?.(i + 1, frameCount);
    const ratio = i / frameCount;
    const targetTime = Math.min(duration - 0.04, Math.max(0.02, ratio * duration));
    await new Promise<void>((resolve) => {
      const onSeeked = () => {
        video.removeEventListener("seeked", onSeeked);
        resolve();
      };
      video.addEventListener("seeked", onSeeked);
      video.currentTime = targetTime;
    });

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/jpeg", 0.86),
    );
    if (blob) {
      files.push(new File([blob], `spin-angle-${String(i + 1).padStart(2, "0")}.jpg`, { type: "image/jpeg" }));
    }
  }

  video.src = "";
  return files;
}

export function Studio3DField({
  images,
  initialVideoUrl,
  initialModel3d,
  initialModel3dUrl,
  initialSpinFrames,
  productName,
}: {
  images: string[];
  initialVideoUrl?: string | null;
  initialModel3d?: string | null;
  initialModel3dUrl?: string | null;
  initialSpinFrames?: string[] | null;
  productName?: string;
}) {
  const [videoUrl, setVideoUrl] = useState(initialVideoUrl ?? "");
  const [model3d, setModel3d] = useState(initialModel3d ?? "");
  const [model3dUrl, setModel3dUrl] = useState(initialModel3dUrl ?? "");
  const [spinFrames, setSpinFrames] = useState<string[]>(initialSpinFrames ?? []);

  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingGlb, setUploadingGlb] = useState(false);
  const [uploadingFrames, setUploadingFrames] = useState(false);
  const [extractStatus, setExtractStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const videoInputRef = useRef<HTMLInputElement>(null);
  const glbInputRef = useRef<HTMLInputElement>(null);
  const framesInputRef = useRef<HTMLInputElement>(null);

  const resolvedArchetype = resolveModelArchetype({
    model3d: model3d || null,
    name: productName || null,
  });

  const activeMode = resolveReal3DMode({
    model3dUrl: model3dUrl || null,
    spinFrames,
  });

  const modeSummary =
    activeMode === "glb"
      ? "Scan 3D réel (.GLB) actif"
      : activeMode === "turntable"
        ? `Tour 360° réel actif (${spinFrames.length} angles)`
        : images.length > 0
          ? "Modèle 3D 360° texturé depuis vos photos"
          : "Ajoutez une photo pour extraire automatiquement les textures 3D";

  const handleVideoUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    setError(null);
    setUploadingVideo(true);
    try {
      const [url] = await uploadMedia([files[0]]);
      setVideoUrl(url);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleGlbUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    setError(null);
    setUploadingGlb(true);
    try {
      const [url] = await uploadMedia([files[0]]);
      setModel3dUrl(url);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setUploadingGlb(false);
    }
  };

  const handleFramesUpload = async (files: FileList | null) => {
    if (!files?.length) return;
    setError(null);
    setUploadingFrames(true);
    try {
      const urls = await uploadMedia(files);
      setSpinFrames((prev) => [...prev, ...urls].slice(0, 36));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setUploadingFrames(false);
    }
  };

  const handleExtract360FromVideo = async () => {
    if (!videoUrl) return;
    setError(null);
    setExtractStatus("Analyse de la vidéo…");
    try {
      const files = await extractFramesFromVideo(videoUrl, 12, (step, total) => {
        setExtractStatus(`Capture angle ${step}/${total}…`);
      });
      if (files.length < 4) {
        throw new Error("Impossible d'extraire suffisamment d'angles.");
      }
      setExtractStatus("Envoi des 12 angles 360°…");
      // Upload in two light batches of 6 so payloads stay fast
      const uploaded: string[] = [];
      for (let i = 0; i < files.length; i += 6) {
        const batch = files.slice(i, i + 6);
        const urls = await uploadMedia(batch);
        uploaded.push(...urls);
      }
      setSpinFrames(uploaded.slice(0, 36));
      setExtractStatus(null);
    } catch (e) {
      setExtractStatus(null);
      setError((e as Error).message);
    }
  };

  return (
    <div className="admin-card space-y-5 p-5">
      {/* Hidden form fields persisted by saveProduct */}
      <input type="hidden" name="videoUrl" value={videoUrl} />
      <input type="hidden" name="model3dUrl" value={model3dUrl} />
      <input type="hidden" name="spinFrames" value={JSON.stringify(spinFrames)} />
      <input type="hidden" name="model3d" value={model3d} />

      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 font-semibold">
            <Rotate3d className="size-4 text-clay" />
            Studio 3D 360° & Scan Réel (Sans API)
          </h2>
          <p className="mt-1 text-xs text-stone">
            Les couleurs, tissus, bois sculpté et coussins sont extraits automatiquement de vos photos sur un vrai meuble 3D rotatif à 360° — ou importez un tour vidéo 360° / scan .GLB.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
          <CheckCircle2 className="size-3.5" />
          {modeSummary}
        </span>
      </div>

      {/* Live Preview of the 360° 3D Object */}
      <div className="overflow-hidden rounded-2xl border border-stone-200 bg-[#efe7dc]">
        <Furniture3DViewer
          archetype={resolvedArchetype}
          images={images}
          videoUrl={videoUrl || null}
          model3dUrl={model3dUrl || null}
          spinFrames={spinFrames}
          dict={dictionaries.fr}
          title={productName || "Aperçu 3D 360°"}
          compact
          className="h-72 w-full sm:h-80"
        />
      </div>

      {/* 0. 360° 3D Silhouette selector */}
      <div className="grid gap-3 rounded-xl border border-stone-200 bg-stone-50/60 p-4 sm:grid-cols-2 sm:items-center">
        <div>
          <span className="text-sm font-semibold">Silhouette 3D 360° (textures extraites de vos photos)</span>
          <p className="mt-0.5 text-[11px] text-stone">
            Choisissez la structure 3D ou laissez Automatique (détecté depuis le nom du produit).
          </p>
        </div>
        <select
          value={model3d}
          onChange={(e) => setModel3d(e.target.value)}
          className="admin-input bg-white text-xs"
        >
          <option value="">Automatique ({resolvedArchetype})</option>
          <option value="salon">Salon marocain (L + Table Travertin + Pouf)</option>
          <option value="corner-sofa">Canapé d&apos;angle moderne (L)</option>
          <option value="sofa">Canapé moderne 3 places</option>
          <option value="armchair">Fauteuil / Chaise sculptée</option>
          <option value="bed">Lit suite capitonné</option>
          <option value="dining-table">Table à manger + Chaises</option>
          <option value="coffee-table">Table basse Travertin sculpturale</option>
          <option value="lamp">Luminaire / Lanterne marocaine</option>
          <option value="mirror">Miroir arche laiton & Console</option>
        </select>
      </div>

      {/* 1. Showroom Video + 1-click 360° Frame Extraction */}
      <div className="rounded-xl border border-stone-200 bg-stone-50/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Film className="size-4 text-clay" />
            <span className="text-sm font-semibold">Vidéo showroom / Tour 360° (.MP4, .WebM)</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => videoInputRef.current?.click()}
              disabled={uploadingVideo}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-stone-100 disabled:opacity-50"
            >
              {uploadingVideo ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
              {uploadingVideo ? "Envoi…" : "Importer vidéo"}
            </button>
            {videoUrl && (
              <button
                type="button"
                onClick={handleExtract360FromVideo}
                disabled={Boolean(extractStatus)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-clay px-3 py-1.5 text-xs font-semibold text-white hover:bg-clay/90 disabled:opacity-60"
              >
                {extractStatus ? <Loader2 className="size-3.5 animate-spin" /> : <Wand2 className="size-3.5" />}
                {extractStatus ?? "Extraire 12 angles 360°"}
              </button>
            )}
          </div>
        </div>
        <div className="mt-2.5 flex gap-2">
          <input
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="/uploads/… ou /media/videos/salon-reel.mp4"
            className="admin-input bg-white text-xs"
          />
          {videoUrl && (
            <button
              type="button"
              onClick={() => setVideoUrl("")}
              className="grid size-9 shrink-0 place-items-center rounded-lg border border-stone-200 bg-white text-rose-600 hover:bg-rose-50"
              aria-label="Retirer la vidéo"
            >
              <Trash2 className="size-4" />
            </button>
          )}
        </div>
        <p className="mt-1.5 text-[11px] text-stone">
          Filmez le meuble en faisant le tour (5–10 s), importez la vidéo puis cliquez sur « Extraire 12 angles 360° » pour créer une vraie rotation 360° photoréaliste.
        </p>
        <input
          ref={videoInputRef}
          type="file"
          accept="video/mp4,video/webm"
          hidden
          onChange={(e) => {
            handleVideoUpload(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {/* 2. Multi-Angle 360° Photos (Turntable) */}
      <div className="rounded-xl border border-stone-200 bg-stone-50/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Images className="size-4 text-clay" />
            <span className="text-sm font-semibold">
              Angles 360° réels ({spinFrames.length} photo{spinFrames.length > 1 ? "s" : ""})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => framesInputRef.current?.click()}
              disabled={uploadingFrames}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-stone-100 disabled:opacity-50"
            >
              {uploadingFrames ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
              {uploadingFrames ? "Envoi…" : "Ajouter photos 360°"}
            </button>
            {spinFrames.length > 0 && (
              <button
                type="button"
                onClick={() => setSpinFrames([])}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="size-3.5" />
                Vider
              </button>
            )}
          </div>
        </div>
        {spinFrames.length > 0 ? (
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {spinFrames.map((src, idx) => (
              <div
                key={`${src}-${idx}`}
                className="relative size-14 shrink-0 overflow-hidden rounded-lg border border-stone-200 bg-white"
              >
                <SmartImage src={src} alt={`Angle ${idx + 1}`} label={`#${idx + 1}`} className="absolute inset-0 size-full" />
                <span className="absolute bottom-0.5 right-0.5 rounded bg-ink/75 px-1 text-[9px] font-bold text-white">
                  {idx + 1}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-1.5 text-[11px] text-stone">
            Optionnel : importez 4 à 24 photos prises autour du meuble (ou extrayez-les directement de la vidéo ci-dessus).
          </p>
        )}
        <input
          ref={framesInputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => {
            handleFramesUpload(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {/* 3. Optional True .GLB 3D Scan */}
      <div className="rounded-xl border border-stone-200 bg-stone-50/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Box className="size-4 text-clay" />
            <span className="text-sm font-semibold">Scan 3D réel (.GLB) — Optionnel</span>
          </div>
          <button
            type="button"
            onClick={() => glbInputRef.current?.click()}
            disabled={uploadingGlb}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-stone-100 disabled:opacity-50"
          >
            {uploadingGlb ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
            {uploadingGlb ? "Envoi…" : "Importer .GLB"}
          </button>
        </div>
        <div className="mt-2.5 flex gap-2">
          <input
            value={model3dUrl}
            onChange={(e) => setModel3dUrl(e.target.value)}
            placeholder="/uploads/mon-salon.glb (scan Polycam, Scaniverse, Blender…)"
            className="admin-input bg-white text-xs"
          />
          {model3dUrl && (
            <button
              type="button"
              onClick={() => setModel3dUrl("")}
              className="grid size-9 shrink-0 place-items-center rounded-lg border border-stone-200 bg-white text-rose-600 hover:bg-rose-50"
              aria-label="Retirer le fichier GLB"
            >
              <Trash2 className="size-4" />
            </button>
          )}
        </div>
        <p className="mt-1.5 text-[11px] text-stone">
          Si vous scannez le meuble en 3D (gratuitement via Scaniverse / Polycam sur téléphone), importez le fichier .glb ici pour une rotation 3D complète.
        </p>
        <input
          ref={glbInputRef}
          type="file"
          accept=".glb,model/gltf-binary"
          hidden
          onChange={(e) => {
            handleGlbUpload(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {error && <p className="rounded-lg bg-rose-50 p-3 text-xs font-medium text-rose-700">{error}</p>}
    </div>
  );
}
