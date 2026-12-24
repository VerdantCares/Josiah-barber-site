import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function csvCell(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const rows = await sql<{
    full_name: string;
    email: string;
    phone: string;
    source: string;
    created_at: string | Date;
  }>("select full_name, email, phone, source, created_at from signups order by created_at desc, id desc");

  const lines = ["Full Name,Email,Phone,Source Page,Date"];
  for (const row of rows) {
    const date = new Date(row.created_at).toISOString();
    lines.push(
      [row.full_name, row.email, row.phone, row.source, date].map((cell) => csvCell(String(cell))).join(","),
    );
  }
  return new Response(lines.join("\n") + "\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="josiah-client-list.csv"',
      "Cache-Control": "no-store",
    },
  });
}
