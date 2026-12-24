import { NextResponse } from "next/server";
import { loadPublicSite } from "@/lib/content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const site = await loadPublicSite();
  return NextResponse.json(site);
}
