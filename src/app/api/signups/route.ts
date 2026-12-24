import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { sameOriginOk } from "@/lib/http";
import { clientIp, recordSignup, signupLimited } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SOURCES = new Set(["home", "book", "drops"]);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Body = {
  name?: unknown;
  email?: unknown;
  phone?: unknown;
  source?: unknown;
  company?: unknown;
};

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  if (!sameOriginOk(request)) {
    return NextResponse.json({ ok: false, error: "Please try again from the site." }, { status: 403 });
  }
  const ip = clientIp(request);
  if (await signupLimited(ip)) {
    return NextResponse.json({ ok: false, error: "Please wait a bit before joining again." }, { status: 429 });
  }
  await recordSignup(ip);

  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ ok: false, error: "Please send a valid form." }, { status: 400 });
  }

  // Hidden field bots fill in. Pretend success so they do not retry.
  if (asString(body.company) !== "") {
    return NextResponse.json({ ok: true });
  }

  const name = asString(body.name).replace(/\s+/g, " ");
  const email = asString(body.email).toLowerCase();
  const phone = asString(body.phone);
  const source = asString(body.source);
  const digits = phone.replace(/\D/g, "");

  if (name.length < 2 || name.length > 80) {
    return NextResponse.json({ ok: false, error: "Please enter your full name." }, { status: 400 });
  }
  if (!EMAIL_RE.test(email) || email.length > 120) {
    return NextResponse.json({ ok: false, error: "Please enter a valid email." }, { status: 400 });
  }
  if (digits.length < 10 || digits.length > 15 || phone.length > 32) {
    return NextResponse.json({ ok: false, error: "Please enter a valid phone number." }, { status: 400 });
  }
  if (!SOURCES.has(source)) {
    return NextResponse.json({ ok: false, error: "Please try again from the site." }, { status: 400 });
  }

  try {
    const recent = await sql<{ n: string | number }>(
      "select count(*)::int as n from signups where email = $1 and created_at > now() - interval '1 hour'",
      [email],
    );
    const count = Number(recent[0]?.n ?? 0);
    if (count >= 5) {
      return NextResponse.json({ ok: false, error: "Please wait a bit before joining again." }, { status: 429 });
    }

    await sql(
      "insert into signups (full_name, email, phone, source) values ($1, $2, $3, $4)",
      [name, email, phone, source],
    );
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Could not save your sign-up. Please try again." }, { status: 500 });
  }
}
