import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const globalForStore = globalThis as unknown as { records: any[] };
if (!globalForStore.records) {
  globalForStore.records = [];
}

export async function GET(req: NextRequest) {
  const key = req.nextUrl.searchParams.get("key");
  const secret = process.env.ADMIN_SECRET || "admin123";

  if (key !== secret) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    ok: true,
    records: globalForStore.records,
  });
}
