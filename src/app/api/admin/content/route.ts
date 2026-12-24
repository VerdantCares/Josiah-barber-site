import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { currentContent, saveContent } from "@/lib/content";
import { DEFAULT_CONTENT, type SiteContent } from "@/lib/defaults";
import { asString, jsonError, safeHttpsUrl, sameOriginOk } from "@/lib/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function text(value: unknown, fallback: string, max: number): string {
  const next = asString(value);
  if (!next) return fallback;
  return next.slice(0, max);
}

export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  return NextResponse.json({ ok: true, content: await currentContent() });
}

export async function PUT(request: Request) {
  if (!sameOriginOk(request)) return jsonError("Please try again from the admin page.", 403);
  const denied = await requireAdmin(request);
  if (denied) return denied;
  let body: Partial<SiteContent>;
  try {
    body = (await request.json()) as Partial<SiteContent>;
  } catch {
    return jsonError("Please send a valid form.", 400);
  }
  const current = await currentContent();
  const squareUrl = safeHttpsUrl(asString(body.squareUrl) || current.squareUrl);
  if (!squareUrl) return jsonError("Square booking URL must start with https://", 400);

  const hours: [string, string][] = DEFAULT_CONTENT.hours.map((pair, i) => {
    const incoming = Array.isArray(body.hours) ? body.hours[i] : undefined;
    const day = Array.isArray(incoming) ? text(incoming[0], pair[0], 20) : pair[0];
    const value = Array.isArray(incoming) ? text(incoming[1], pair[1], 40) : pair[1];
    return [day, value];
  });

  const stayPerks: [string, string][] = DEFAULT_CONTENT.stayPerks.map((pair, i) => {
    const incoming = Array.isArray(body.stayPerks) ? body.stayPerks[i] : undefined;
    const title = Array.isArray(incoming) ? text(incoming[0], pair[0], 80) : pair[0];
    const detail = Array.isArray(incoming) ? text(incoming[1], pair[1], 180) : pair[1];
    return [title, detail];
  });

  const content: SiteContent = {
    ...current,
    heroKicker: text(body.heroKicker, current.heroKicker, 80),
    heroName: text(body.heroName, current.heroName, 80),
    heroBio: text(body.heroBio, current.heroBio, 400),
    shopName: text(body.shopName, current.shopName, 80),
    address: text(body.address, current.address, 160),
    phone: text(body.phone, current.phone, 32),
    hours,
    squareUrl,
    stayKicker: text(body.stayKicker, current.stayKicker, 40),
    stayHeading: text(body.stayHeading, current.stayHeading, 80),
    stayBody: text(body.stayBody, current.stayBody, 240),
    stayPerks,
    dropsKicker: text(body.dropsKicker, current.dropsKicker, 40),
    dropsHeading: text(body.dropsHeading, current.dropsHeading, 80),
    dropsBody: text(body.dropsBody, current.dropsBody, 240),
    dropsNote: text(body.dropsNote, current.dropsNote, 200),
    homeDropsHeading: text(body.homeDropsHeading, current.homeDropsHeading, 80),
    homeDropsBody: text(body.homeDropsBody, current.homeDropsBody, 240),
  };
  await saveContent(content);
  return NextResponse.json({ ok: true, content });
}
