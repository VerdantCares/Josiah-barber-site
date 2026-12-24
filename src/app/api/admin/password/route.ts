import { NextResponse } from "next/server";
import { changePassword, createSessionCookie, requireAdmin, validPassword } from "@/lib/auth";
import { asString, jsonError, sameOriginOk } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOriginOk(request)) return jsonError("Please try again from the admin page.", 403);
  const denied = await requireAdmin(request);
  if (denied) return denied;
  let body: { current?: unknown; next?: unknown; confirm?: unknown };
  try {
    body = (await request.json()) as { current?: unknown; next?: unknown; confirm?: unknown };
  } catch {
    return jsonError("Please send a valid form.", 400);
  }
  const current = asString(body.current);
  const next = asString(body.next);
  const confirm = asString(body.confirm);
  if (!validPassword(next)) return jsonError("Use a password with at least 8 characters.", 400);
  if (next !== confirm) return jsonError("Those passwords do not match.", 400);
  if (!(await changePassword(current, next))) return jsonError("That current password is not correct.", 401);
  const cookie = await createSessionCookie(request);
  const response = NextResponse.json({ ok: true });
  if (cookie) response.headers.set("Set-Cookie", cookie);
  return response;
}
