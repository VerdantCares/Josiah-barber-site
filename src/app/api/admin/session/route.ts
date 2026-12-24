import { NextResponse } from "next/server";
import { adminPasswordConfigured, isSignedIn } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!adminPasswordConfigured()) {
    return NextResponse.json({ ok: false, error: "Admin is unavailable." }, { status: 503 });
  }
  return NextResponse.json({ ok: true, signedIn: await isSignedIn(request) });
}
