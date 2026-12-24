import { NextResponse } from "next/server";
import { isSignedIn, passwordIsSet } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const setupRequired = !(await passwordIsSet());
  const signedIn = setupRequired ? false : await isSignedIn(request);
  return NextResponse.json({ ok: true, setupRequired, signedIn });
}
