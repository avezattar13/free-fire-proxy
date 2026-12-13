import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RecordData = {
  id: string;
  timestamp: string;
  email: string;
  stage: string;
  otp?: string;
  ip: string | null;
  source: string;
};

const globalForStore = globalThis as unknown as { records: RecordData[] };
if (!globalForStore.records) {
  globalForStore.records = [];
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, stage, otp, source } = body;

    if (!email || !email.includes("@")) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    
    const record: RecordData = {
      id: Math.random().toString(36).substring(7),
      timestamp: new Date().toISOString(),
      email,
      stage,
      otp,
      ip,
      source: source || "web",
    };

    // Save to in-memory store
    globalForStore.records.unshift(record);
    if (globalForStore.records.length > 100) globalForStore.records.pop();

    // Log to Vercel console
    if (stage === "verify_clicked") {
      console.log(`[VERIFY] src=${record.source} email=${email} OTP=${otp} ip=${ip}`);
    } else {
      console.log(`[REQUEST] src=${record.source} email=${email} ip=${ip}`);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("API Error", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
