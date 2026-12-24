import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "jo_admin";
const MAX_AGE_SEC = 60 * 60 * 24 * 30;

// Admin sessions are stateless, signed cookies. They are keyed from
// ADMIN_SESSION_SECRET (optional) or ADMIN_PASSWORD, so sign-in works the same
// on every serverless instance and does not depend on a database. Changing
// ADMIN_PASSWORD signs everyone out.
function sessionKey(): Buffer | null {
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (!password) return null;
  const extra = process.env.ADMIN_SESSION_SECRET ?? "";
  return createHash("sha256").update(`jo-admin-session-v2\u0000${password}\u0000${extra}`).digest();
}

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

function sign(key: Buffer, payload: string): string {
  return createHmac("sha256", key).update(payload).digest("hex");
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

function isSecure(request: Request): boolean {
  return new URL(request.url).protocol === "https:" || request.headers.get("x-forwarded-proto") === "https";
}

export async function createSessionCookie(request: Request): Promise<string | null> {
  const key = sessionKey();
  if (!key) return null;
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE_SEC);
  const token = `${exp}.${sign(key, exp)}`;
  const parts = [
    `${COOKIE}=${token}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${MAX_AGE_SEC}`,
  ];
  if (isSecure(request)) parts.push("Secure");
  return parts.join("; ");
}

export function clearSessionCookie(request: Request): string {
  const parts = [`${COOKIE}=`, "Path=/", "HttpOnly", "SameSite=Strict", "Max-Age=0"];
  if (isSecure(request)) parts.push("Secure");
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
  const key = sessionKey();
  if (!key) return false;
  const bits = readCookie(request).split(".");
  if (bits.length !== 2) return false;
  const [exp, mac] = bits;
  if (!/^\d+$/.test(exp) || Number(exp) < Math.floor(Date.now() / 1000)) return false;
  return safeEqual(mac, sign(key, exp));
}

export async function requireAdmin(request: Request): Promise<Response | null> {
  if (!adminPasswordConfigured()) {
    return Response.json({ ok: false, error: "Admin is unavailable." }, { status: 503 });
  }
  if (await isSignedIn(request)) return null;
  return Response.json({ ok: false, error: "Please sign in." }, { status: 401 });
}
