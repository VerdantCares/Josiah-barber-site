import { NextResponse } from "next/server";
import { adminPasswordConfigured, checkAdminPassword, createSessionCookie } from "@/lib/auth";
import { asString, jsonError, sameOriginOk } from "@/lib/http";
import { clearLoginFailures, clientIp, loginLocked, recordLoginFailure } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOriginOk(request)) return jsonError("Please try again from the admin page.", 403);
  if (!adminPasswordConfigured()) return jsonError("Admin is unavailable.", 503);
  const ip = clientIp(request);
  // Rate limiting is best-effort: if the database is unavailable, still allow sign-in.
  if (await loginLocked(ip).catch(() => false)) return jsonError("Too many attempts. Please wait and try again.", 429);
  let body: { password?: unknown };
  try {
    body = (await request.json()) as { password?: unknown };
  } catch {
    return jsonError("Please send a valid form.", 400);
  }
  const password = asString(body.password);
  await new Promise((resolve) => setTimeout(resolve, 250));
  if (!checkAdminPassword(password)) {
    await recordLoginFailure(ip).catch(() => undefined);
    return jsonError("That password is not correct.", 401);
  }
  await clearLoginFailures(ip).catch(() => undefined);
  const cookie = await createSessionCookie(request);
  const response = NextResponse.json({ ok: true });
  if (cookie) response.headers.set("Set-Cookie", cookie);
  return response;
}
