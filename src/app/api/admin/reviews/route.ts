import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { loadReviews, materializeReviews } from "@/lib/content";
import { asString, jsonError, sameOriginOk } from "@/lib/http";
import { sql } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function reviewFields(body: Record<string, unknown>) {
  const name = asString(body.name).slice(0, 80);
  const text = asString(body.text).slice(0, 2000);
  const when = asString(body.when).slice(0, 40) || "Recently";
  const source = asString(body.source).slice(0, 40) || "Client";
  const stars = Math.min(5, Math.max(1, Number(body.stars) || 5));
  return { name, text, when, source, stars };
}

export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  await materializeReviews();
  return NextResponse.json({ ok: true, reviews: await loadReviews() });
}

export async function POST(request: Request) {
  if (!sameOriginOk(request)) return jsonError("Please try again from the admin page.", 403);
  const denied = await requireAdmin(request);
  if (denied) return denied;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonError("Please send a valid form.", 400);
  }
  const fields = reviewFields(body);
  if (fields.name.length < 1 || fields.text.length < 1) return jsonError("Please add a name and review.", 400);
  await materializeReviews();
  const order = await sql<{ n: number }>("select coalesce(max(sort_order), -1)::int + 1 as n from reviews");
  await sql(
    "insert into reviews (name, stars, when_label, body, source, sort_order) values ($1, $2, $3, $4, $5, $6)",
    [fields.name, fields.stars, fields.when, fields.text, fields.source, Number(order[0]?.n ?? 0)],
  );
  return NextResponse.json({ ok: true, reviews: await loadReviews() });
}

export async function PUT(request: Request) {
  if (!sameOriginOk(request)) return jsonError("Please try again from the admin page.", 403);
  const denied = await requireAdmin(request);
  if (denied) return denied;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonError("Please send a valid form.", 400);
  }
  const id = Number(body.id);
  if (!Number.isInteger(id) || id < 1) return jsonError("Please choose a review.", 400);
  const fields = reviewFields(body);
  if (fields.name.length < 1 || fields.text.length < 1) return jsonError("Please add a name and review.", 400);
  await materializeReviews();
  await sql(
    "update reviews set name = $1, stars = $2, when_label = $3, body = $4, source = $5 where id = $6",
    [fields.name, fields.stars, fields.when, fields.text, fields.source, id],
  );
  return NextResponse.json({ ok: true, reviews: await loadReviews() });
}

export async function DELETE(request: Request) {
  if (!sameOriginOk(request)) return jsonError("Please try again from the admin page.", 403);
  const denied = await requireAdmin(request);
  if (denied) return denied;
  let body: { id?: unknown };
  try {
    body = (await request.json()) as { id?: unknown };
  } catch {
    return jsonError("Please send a valid request.", 400);
  }
  const id = Number(body.id);
  if (!Number.isInteger(id) || id < 1) return jsonError("Please choose a review.", 400);
  await materializeReviews();
  await sql("delete from reviews where id = $1", [id]);
  return NextResponse.json({ ok: true, reviews: await loadReviews() });
}
