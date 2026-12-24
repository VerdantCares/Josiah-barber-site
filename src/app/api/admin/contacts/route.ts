import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export type ContactRow = {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  source: string;
  created_at: string;
};

export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const rows = await sql<ContactRow>(
    "select id, full_name, email, phone, source, created_at from signups order by created_at desc, id desc",
  );
  return NextResponse.json({
    ok: true,
    contacts: rows.map((row) => ({
      id: row.id,
      name: row.full_name,
      email: row.email,
      phone: row.phone,
      source: row.source,
      date: row.created_at,
    })),
  });
}
