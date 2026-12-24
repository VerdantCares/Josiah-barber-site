import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { currentContent, saveContent } from "@/lib/content";
import { jsonError, sameOriginOk } from "@/lib/http";
import { storeUploadedImage } from "@/lib/media";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!sameOriginOk(request)) return jsonError("Please try again from the admin page.", 403);
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const form = await request.formData();
  const file = form.get("photo");
  if (!(file instanceof File)) return jsonError("Please choose a photo.", 400);
  try {
    const id = await storeUploadedImage(file);
    const content = await currentContent();
    content.heroPhotoSrc = `/api/media/${id}`;
    content.heroPhotoAlt = content.heroName;
    await saveContent(content);
    return NextResponse.json({ ok: true, src: content.heroPhotoSrc });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save that photo.";
    return jsonError(message, 400);
  }
}
