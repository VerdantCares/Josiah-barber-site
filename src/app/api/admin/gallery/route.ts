import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { loadGallery, materializeGallery } from "@/lib/content";
import { asString, jsonError, sameOriginOk } from "@/lib/http";
import { storeUploadedImage } from "@/lib/media";
import { sql } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function idForSrc(src: string): Promise<number | null> {
  const rows = await sql<{ id: number }>(
    "select id from gallery_photos where static_src = $1 or ('/api/media/' || media_id::text) = $1 order by id asc limit 1",
    [src],
  );
  return rows[0]?.id ?? null;
}

export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const gallery = await loadGallery();
  return NextResponse.json({ ok: true, ...gallery });
}

export async function POST(request: Request) {
  if (!sameOriginOk(request)) return jsonError("Please try again from the admin page.", 403);
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const form = await request.formData();
  const file = form.get("photo");
  if (!(file instanceof File)) return jsonError("Please choose a photo.", 400);
  const caption = (asString(form.get("caption")) || "Fresh cut").slice(0, 80);
  try {
    await materializeGallery();
    const mediaId = await storeUploadedImage(file);
    const order = await sql<{ n: number }>("select coalesce(max(sort_order), -1)::int + 1 as n from gallery_photos");
    await sql(
      "insert into gallery_photos (media_id, alt, caption, sort_order) values ($1, $2, $3, $4)",
      [mediaId, caption, caption, Number(order[0]?.n ?? 0)],
    );
    return NextResponse.json({ ok: true, ...(await loadGallery()) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save that photo.";
    return jsonError(message, 400);
  }
}

export async function DELETE(request: Request) {
  if (!sameOriginOk(request)) return jsonError("Please try again from the admin page.", 403);
  const denied = await requireAdmin(request);
  if (denied) return denied;
  let body: { id?: unknown; src?: unknown };
  try {
    body = (await request.json()) as { id?: unknown; src?: unknown };
  } catch {
    return jsonError("Please send a valid request.", 400);
  }
  await materializeGallery();
  let id = Number(body.id);
  if (!Number.isInteger(id) || id < 1) {
    const src = asString(body.src);
    id = (await idForSrc(src)) ?? 0;
  }
  if (!Number.isInteger(id) || id < 1) return jsonError("Please choose a photo.", 400);
  await sql("delete from gallery_photos where id = $1", [id]);
  return NextResponse.json({ ok: true, ...(await loadGallery()) });
}

export async function PUT(request: Request) {
  if (!sameOriginOk(request)) return jsonError("Please try again from the admin page.", 403);
  const denied = await requireAdmin(request);
  if (denied) return denied;
  let body: { ids?: unknown; srcs?: unknown };
  try {
    body = (await request.json()) as { ids?: unknown; srcs?: unknown };
  } catch {
    return jsonError("Please send a valid request.", 400);
  }
  await materializeGallery();
  let ids: number[] = [];
  if (Array.isArray(body.ids) && body.ids.every((id) => Number.isInteger(Number(id)))) {
    ids = body.ids.map((id) => Number(id));
  } else if (Array.isArray(body.srcs)) {
    for (const src of body.srcs) {
      const id = await idForSrc(asString(src));
      if (id) ids.push(id);
    }
  } else {
    return jsonError("Please send the photo order.", 400);
  }
  for (let i = 0; i < ids.length; i++) {
    await sql("update gallery_photos set sort_order = $1 where id = $2", [i, ids[i]]);
  }
  return NextResponse.json({ ok: true, ...(await loadGallery()) });
}
