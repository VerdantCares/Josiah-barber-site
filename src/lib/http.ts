import { NextResponse } from "next/server";

export function jsonError(message: string, status: number) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

const PUBLIC_ORIGIN = "https://elyria-barber.apps.grok.bot";

// Hosts this site is served from. bookjosiah.com redirects (308) to www.bookjosiah.com,
// but both are accepted so either address can sign in.
const SITE_HOSTS = new Set(["bookjosiah.com", "www.bookjosiah.com"]);

function requestOrigin(request: Request): string | null {
  const origin = request.headers.get("origin");
  if (origin && origin !== "null") {
    try {
      return new URL(origin).origin;
    } catch {
      return null;
    }
  }
  const referer = request.headers.get("referer");
  if (!referer) return null;
  try {
    return new URL(referer).origin;
  } catch {
    return null;
  }
}

function requestHosts(request: Request): Set<string> {
  const hosts = new Set<string>();
  for (const value of [
    request.headers.get("x-forwarded-host"),
    request.headers.get("host"),
  ]) {
    for (const part of (value ?? "").split(",")) {
      const host = part.trim().toLowerCase();
      if (host) hosts.add(host);
    }
  }
  try {
    hosts.add(new URL(request.url).host.toLowerCase());
  } catch {
    // ignore
  }
  return hosts;
}

function allowedOrigin(origin: string, request: Request): boolean {
  if (origin === PUBLIC_ORIGIN) return true;
  const configured = process.env.APP_ORIGIN?.trim();
  if (configured && origin === configured) return true;
  try {
    const url = new URL(origin);
    if (url.protocol !== "http:" && url.protocol !== "https:") return false;
    const host = url.host.toLowerCase();
    const hostname = url.hostname.toLowerCase();
    if (SITE_HOSTS.has(hostname)) return url.protocol === "https:";
    // Same host the request was sent to (covers custom domains added later).
    // A cross-site page cannot forge the browser-set Origin header, so matching
    // it against our own host still blocks cross-site writes.
    if (requestHosts(request).has(host)) return true;
    // Local previews only.
    return hostname === "localhost" || hostname === "127.0.0.1";
  } catch {
    return false;
  }
}

export function sameOriginOk(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return false;
  const origin = requestOrigin(request);
  if (!origin) return false;
  return allowedOrigin(origin, request);
}

export function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function phoneTel(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return "+1" + digits;
  if (digits.length === 11 && digits.startsWith("1")) return "+" + digits;
  return digits ? "+" + digits : "";
}

export function mapsUrl(address: string): string {
  return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(address.replace(/\n/g, ", "));
}

export function safeHttpsUrl(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}
