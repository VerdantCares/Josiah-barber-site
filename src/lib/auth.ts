import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { sql } from "@/lib/db";

const COOKIE = "jo_admin";
const MAX_AGE_SEC = 60 * 60 * 24 * 30;

type AuthRow = {
  password_hash: string;
  session_secret: string;
  session_version: number;
};

export function adminPasswordConfigured(): boolean {
  return (process.env.ADMIN_PASSWORD ?? "").length > 0;
}

export function checkAdminPassword(password: string): boolean {
  const expected = process.env.ADMIN_PASSWORD ?? "";
  if (!expected) return false;
  const left = createHash("sha256").update(password).digest();
  const right = createHash("sha256").update(expected).digest();
  return timingSafeEqual(left, right);
}

async function ensureSessionRow(): Promise<void> {
  const secret = randomBytes(32).toString("hex");
  await sql(
    `insert into admin_auth (id, password_hash, session_secret)
     values (1, 'env', $1)
     on conflict (id) do nothing`,
    [secret],
  );
}

async function authRow(): Promise<AuthRow | null> {
  const rows = await sql<AuthRow>(
    "select password_hash, session_secret, session_version from admin_auth where id = 1",
  );
  return rows[0] ?? null;
}

function sign(secret: string, payload: string): string {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export async function createSessionCookie(request: Request): Promise<string | null> {
  await ensureSessionRow();
  const row = await authRow();
  if (!row) return null;
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE_SEC;
  const payload = `${row.session_version}.${exp}`;
  const token = `${payload}.${sign(row.session_secret, payload)}`;
  const secure = new URL(request.url).protocol === "https:" || request.headers.get("x-forwarded-proto") === "https";
  const parts = [
    `${COOKIE}=${token}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${MAX_AGE_SEC}`,
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function clearSessionCookie(request: Request): string {
  const secure = new URL(request.url).protocol === "https:" || request.headers.get("x-forwarded-proto") === "https";
  const parts = [`${COOKIE}=`, "Path=/", "HttpOnly", "SameSite=Strict", "Max-Age=0"];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

function readCookie(request: Request): string {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === COOKIE) return rest.join("=");
  }
  return "";
}

export async function isSignedIn(request: Request): Promise<boolean> {
  if (!adminPasswordConfigured()) return false;
  const row = await authRow();
  if (!row) return false;
  const token = readCookie(request);
  const bits = token.split(".");
  if (bits.length !== 3) return false;
  const [version, exp, mac] = bits;
  if (Number(version) !== row.session_version) return false;
  if (!/^\d+$/.test(exp) || Number(exp) < Math.floor(Date.now() / 1000)) return false;
  const payload = `${version}.${exp}`;
  return safeEqual(mac, sign(row.session_secret, payload));
}

export async function requireAdmin(request: Request): Promise<Response | null> {
  if (!adminPasswordConfigured()) {
    return Response.json({ ok: false, error: "Admin is unavailable." }, { status: 503 });
  }
  if (await isSignedIn(request)) return null;
  return Response.json({ ok: false, error: "Please sign in." }, { status: 401 });
}
