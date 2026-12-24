import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { sql } from "@/lib/db";

const scrypt = promisify(scryptCb);
const COOKIE = "jo_admin";
const MAX_AGE_SEC = 60 * 60 * 24 * 30;

type AuthRow = {
  password_hash: string;
  session_secret: string;
  session_version: number;
};

export async function passwordIsSet(): Promise<boolean> {
  const rows = await sql<{ id: number }>("select id from admin_auth where id = 1");
  return rows.length > 0;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = (await scrypt(password, salt, 64)) as Buffer;
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, saltHex, hashHex] = stored.split("$");
  if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
  const salt = Buffer.from(saltHex, "hex");
  const expected = Buffer.from(hashHex, "hex");
  const actual = (await scrypt(password, salt, expected.length)) as Buffer;
  if (actual.length !== expected.length) return false;
  return timingSafeEqual(actual, expected);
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
    "SameSite=Lax",
    `Max-Age=${MAX_AGE_SEC}`,
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function clearSessionCookie(request: Request): string {
  const secure = new URL(request.url).protocol === "https:" || request.headers.get("x-forwarded-proto") === "https";
  const parts = [`${COOKIE}=`, "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"];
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
  if (await isSignedIn(request)) return null;
  return Response.json({ ok: false, error: "Please sign in." }, { status: 401 });
}

export async function setupPassword(password: string): Promise<"created" | "exists"> {
  const passwordHash = await hashPassword(password);
  const secret = randomBytes(32).toString("hex");
  const rows = await sql<{ id: number }>(
    `insert into admin_auth (id, password_hash, session_secret)
     values (1, $1, $2)
     on conflict (id) do nothing
     returning id`,
    [passwordHash, secret],
  );
  return rows.length > 0 ? "created" : "exists";
}

export async function checkPassword(password: string): Promise<boolean> {
  const row = await authRow();
  if (!row) return false;
  return verifyPassword(password, row.password_hash);
}

export async function changePassword(current: string, next: string): Promise<boolean> {
  const row = await authRow();
  if (!row) return false;
  if (!(await verifyPassword(current, row.password_hash))) return false;
  const passwordHash = await hashPassword(next);
  const secret = randomBytes(32).toString("hex");
  await sql(
    `update admin_auth
     set password_hash = $1, session_secret = $2, session_version = session_version + 1, updated_at = now()
     where id = 1`,
    [passwordHash, secret],
  );
  return true;
}

export function validPassword(password: string): boolean {
  return password.length >= 8 && password.length <= 128;
}
