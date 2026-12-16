import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { getAdmin } from "@/lib/auth";
import { UPLOAD_DIR } from "@/lib/uploads";
import { validateGlbHeader } from "@/lib/three/photo-depth-engine";

const IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

const VIDEO_TYPES: Record<string, string> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mp4",
};

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_RICH_MEDIA_BYTES = 25 * 1024 * 1024;

function resolveUploadSpec(file: File): { ext: string; mime: string; maxBytes: number; isGlb?: boolean } | null {
  if (IMAGE_TYPES[file.type]) {
    return { ext: IMAGE_TYPES[file.type], mime: file.type, maxBytes: MAX_IMAGE_BYTES };
  }
  if (VIDEO_TYPES[file.type]) {
    return { ext: VIDEO_TYPES[file.type], mime: file.type, maxBytes: MAX_RICH_MEDIA_BYTES };
  }
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".glb") || file.type === "model/gltf-binary") {
    return { ext: "glb", mime: "model/gltf-binary", maxBytes: MAX_RICH_MEDIA_BYTES, isGlb: true };
  }
  if (lower.endsWith(".mp4")) {
    return { ext: "mp4", mime: "video/mp4", maxBytes: MAX_RICH_MEDIA_BYTES };
  }
  if (lower.endsWith(".webm")) {
    return { ext: "webm", mime: "video/webm", maxBytes: MAX_RICH_MEDIA_BYTES };
  }
  return null;
}

export async function POST(req: Request) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const form = await req.formData();
  const files = form.getAll("file").filter((f): f is File => f instanceof File);
  if (!files.length) return NextResponse.json({ error: "Aucun fichier" }, { status: 400 });

  const urls: string[] = [];
  for (const file of files.slice(0, 24)) {
    const spec = resolveUploadSpec(file);
    if (!spec) {
      return NextResponse.json(
        { error: `Format non supporté : ${file.name} (JPG, PNG, WebP, MP4, WebM ou GLB)` },
        { status: 400 },
      );
    }
    if (file.size > spec.maxBytes) {
      const mb = Math.round(spec.maxBytes / (1024 * 1024));
      return NextResponse.json(
        { error: `Fichier trop lourd (max ${mb} Mo) : ${file.name}` },
        { status: 400 },
      );
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    if (spec.isGlb && !validateGlbHeader(bytes)) {
      return NextResponse.json(
        { error: `Fichier .glb invalide : ${file.name}` },
        { status: 400 },
      );
    }

    const name = `${new Date().toISOString().slice(0, 7)}/${randomUUID()}.${spec.ext}`;

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const { put } = await import("@vercel/blob");
      const blob = await put(`azizi/${name}`, Buffer.from(bytes), {
        access: "public",
        contentType: spec.mime,
      });
      urls.push(blob.url);
    } else {
      const baseDir = path.resolve(UPLOAD_DIR);
      const dest = path.resolve(baseDir, name);
      if (!dest.startsWith(baseDir + path.sep)) {
        return NextResponse.json({ error: "Chemin invalide" }, { status: 400 });
      }
      await fs.mkdir(path.dirname(dest), { recursive: true });
      await fs.writeFile(dest, bytes);
      urls.push(`/uploads/${name}`);
    }
  }
  return NextResponse.json({ urls });
}
