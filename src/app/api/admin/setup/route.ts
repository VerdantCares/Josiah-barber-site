import { NextResponse } from "next/server";
import { createSessionCookie, setupPassword, validPassword } from "@/lib/auth";
import { asString, jsonError, sameOriginOk } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOriginOk(request)) return jsonError("Please try again from the admin page.", 403);
  let body: { password?: unknown; confirm?: unknown };
  try {
    body = (await request.json()) as { password?: unknown; confirm?: unknown };
  } catch {
    return jsonError("Please send a valid form.", 400);
  }
  const password = asString(body.password);
  const confirm = asString(body.confirm);
  if (!validPassword(password)) return jsonError("Use a password with at least 8 characters.", 400);
  if (password !== confirm) return jsonError("Those passwords do not match.", 400);
  const result = await setupPassword(password);
  if (result === "exists") return jsonError("An admin password is already set.", 409);
  const cookie = await createSessionCookie(request);
  const response = NextResponse.json({ ok: true });
  if (cookie) response.headers.set("Set-Cookie", cookie);
  return response;
}
