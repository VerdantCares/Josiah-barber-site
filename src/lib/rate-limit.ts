import { sql } from "@/lib/db";

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim() ?? "";
    if (first) return first.slice(0, 80);
  }
  const real = request.headers.get("x-real-ip")?.trim() ?? "";
  if (real) return real.slice(0, 80);
  return "unknown";
}

async function countSince(bucket: string, window: "15 minutes" | "1 minute"): Promise<number> {
  const rows = await sql<{ n: number }>(
    `select count(*)::int as n from rate_events where bucket = $1 and created_at > now() - interval '${window}'`,
    [bucket],
  );
  return Number(rows[0]?.n ?? 0);
}

async function record(bucket: string): Promise<void> {
  await sql("delete from rate_events where created_at < now() - interval '1 day'");
  await sql("insert into rate_events (bucket) values ($1)", [bucket]);
}

export async function loginLocked(ip: string): Promise<boolean> {
  return (await countSince(`login:${ip}`, "15 minutes")) >= 5;
}

export async function recordLoginFailure(ip: string): Promise<void> {
  await record(`login:${ip}`);
}

export async function clearLoginFailures(ip: string): Promise<void> {
  await sql("delete from rate_events where bucket = $1", [`login:${ip}`]);
}

export async function signupLimited(ip: string): Promise<boolean> {
  const [ipCount, globalCount] = await Promise.all([
    countSince(`signup:${ip}`, "15 minutes"),
    countSince("signup:global", "1 minute"),
  ]);
  return ipCount >= 5 || globalCount >= 30;
}

export async function recordSignup(ip: string): Promise<void> {
  await record(`signup:${ip}`);
  await record("signup:global");
}
