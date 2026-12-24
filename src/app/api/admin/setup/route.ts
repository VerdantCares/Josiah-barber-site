import { jsonError } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST() {
  return jsonError("Not found.", 404);
}

export async function GET() {
  return jsonError("Not found.", 404);
}
