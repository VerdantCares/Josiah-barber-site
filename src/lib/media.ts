import sharp from "sharp";
import { sql } from "@/lib/db";

const MAX_BYTES = 8 * 1024 * 1024;

function looksLikeImage(buf: Buffer): boolean {
  if (buf.length < 12) return false;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return true;
  if (buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") return true;
  // iPhone photos are often HEIC. sharp can usually decode them.
  if (buf.toString("ascii", 4, 8) === "ftyp") return true;
  return false;
}

export async function storeUploadedImage(file: File): Promise<number> {
  if (file.size <= 0 || file.size > MAX_BYTES) {
    throw new Error("Please choose a photo under 8 MB.");
  }
  const input = Buffer.from(await file.arrayBuffer());
  if (!looksLikeImage(input)) {
    throw new Error("Please upload a photo from your library.");
  }
  let output: Buffer;
  try {
    output = await sharp(input, { failOn: "none" })
      .rotate()
      .resize({ width: 1600, height: 2000, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 82 })
      .toBuffer();
  } catch {
    throw new Error("That photo could not be read. Try another one.");
  }
  const rows = await sql<{ id: number }>(
    "insert into media (mime, bytes) values ($1, $2) returning id",
    ["image/jpeg", output],
  );
  return Number(rows[0].id);
}

export async function readMedia(id: number): Promise<{ mime: string; bytes: Buffer } | null> {
  const rows = await sql<{ mime: string; bytes: Buffer | Uint8Array }>(
    "select mime, bytes from media where id = $1",
    [id],
  );
  const row = rows[0];
  if (!row) return null;
  const bytes = Buffer.isBuffer(row.bytes) ? row.bytes : Buffer.from(row.bytes);
  return { mime: row.mime, bytes };
}
