import sharp from "sharp";
import { sql } from "@/lib/db";

const MAX_BYTES = 8 * 1024 * 1024;
const MAX_EDGE = 1200;
const JPEG_QUALITY = 80;

function looksLikeImage(buf: Buffer): boolean {
  if (buf.length < 12) return false;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return true;
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return true;
  // iPhone photos are often HEIC. sharp can usually decode them.
  if (buf.toString("ascii", 4, 8) === "ftyp") return true;
  return false;
}

export async function compressUploadedImage(file: File): Promise<Buffer> {
  if (file.size <= 0 || file.size > MAX_BYTES) {
    throw new Error("Please choose a photo under 8 MB.");
  }
  const input = Buffer.from(await file.arrayBuffer());
  if (!looksLikeImage(input)) {
    throw new Error("Please upload a photo from your library.");
  }
  try {
    return await sharp(input, { failOn: "none" })
      .rotate()
      .resize({ width: MAX_EDGE, height: MAX_EDGE, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: JPEG_QUALITY })
      .toBuffer();
  } catch {
    throw new Error("That photo could not be read. Try another one.");
  }
}

export async function storeUploadedImage(file: File): Promise<string> {
  const output = await compressUploadedImage(file);
  return `data:image/jpeg;base64,${output.toString("base64")}`;
}

function asBuffer(bytes: Buffer | Uint8Array | string): Buffer {
  if (Buffer.isBuffer(bytes)) return bytes;
  if (bytes instanceof Uint8Array) return Buffer.from(bytes);
  if (typeof bytes === "string") {
    const hex = bytes.startsWith("\\x") ? bytes.slice(2) : bytes;
    if (/^[0-9a-fA-F]+$/.test(hex) && hex.length % 2 === 0) return Buffer.from(hex, "hex");
    return Buffer.from(bytes, "base64");
  }
  return Buffer.from(bytes);
}

export async function readMedia(id: number): Promise<{ mime: string; bytes: Buffer } | null> {
  const rows = await sql<{ mime: string; bytes: Buffer | Uint8Array | string }>(
    "select mime, bytes from media where id = $1",
    [id],
  );
  const row = rows[0];
  if (!row) return null;
  return { mime: row.mime, bytes: asBuffer(row.bytes) };
}
