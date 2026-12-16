import { resolveUploadDir } from "./runtime-config";

export const UPLOAD_DIR = resolveUploadDir(process.env, process.cwd());
