import { NextResponse } from "next/server";
import { checkPassword, createSessionCookie, passwordIsSet } from "@/lib/auth";
import { asString, jsonError, sameOriginOk } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOriginOk(request)) return jsonError("Please try again from the admin page.", 403);
  if (!(await passwordIsSet())) return jsonError("Create your admin password first.", 409);
  let body: { password?: unknown };
  try {
    body = (await request.json()) as { password?: unknown };
  } catch {
    return jsonError("Please send a valid form.", 400);
  }
  const password = asString(body.password);
  await new Promise((resolve) => setTimeout(resolve, 250));
  if (!(await checkPassword(password))) return jsonError("That password is not correct.", 401);
  const cookie = await createSessionCookie(request);
  const response = NextResponse.json({ ok: true });
  if (cookie) response.headers.set("Set-Cookie", cookie);
  return response;
}
