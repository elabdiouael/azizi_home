import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { getAdmin } from "@/lib/auth";
import { UPLOAD_DIR } from "@/lib/uploads";

const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};
const MAX = 8 * 1024 * 1024;

export async function POST(req: Request) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const form = await req.formData();
  const files = form.getAll("file").filter((f): f is File => f instanceof File);
  if (!files.length) return NextResponse.json({ error: "Aucun fichier" }, { status: 400 });

  const urls: string[] = [];
  for (const file of files.slice(0, 12)) {
    const ext = ALLOWED[file.type];
    if (!ext) return NextResponse.json({ error: `Format non supporté : ${file.name}` }, { status: 400 });
    if (file.size > MAX) return NextResponse.json({ error: `Image trop lourde (max 8 Mo) : ${file.name}` }, { status: 400 });
    const name = `${new Date().toISOString().slice(0, 7)}/${randomUUID()}.${ext}`;

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const { put } = await import("@vercel/blob");
      const blob = await put(`azizi/${name}`, file, { access: "public", contentType: file.type });
      urls.push(blob.url);
    } else {
      const dest = path.join(UPLOAD_DIR, name);
      await fs.mkdir(path.dirname(dest), { recursive: true });
      await fs.writeFile(dest, Buffer.from(await file.arrayBuffer()));
      urls.push(`/uploads/${name}`);
    }
  }
  return NextResponse.json({ urls });
}
