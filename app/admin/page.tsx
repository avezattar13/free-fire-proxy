"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";

type RecordData = {
  id: string;
  timestamp: string;
  email: string;
  stage: string;
  otp?: string;
  ip: string | null;
  source: string;
};

function AdminInner() {
  const searchParams = useSearchParams();
  const key = searchParams.get("key");
  const [records, setRecords] = useState<RecordData[]>([]);
  const [status, setStatus] = useState<"loading" | "ok" | "denied">("loading");

  useEffect(() => {
    if (!key) {
      setStatus("denied");
      return;
    }

    const fetchRecords = async () => {
      try {
        const res = await fetch(`/api/records?key=${encodeURIComponent(key)}`);
        if (res.status === 401) {
          setStatus("denied");
          return;
        }
        const data = await res.json();
        if (data.ok) {
          setRecords(data.records);
          setStatus("ok");
        }
      } catch {
        // Ignore
      }
    };

    fetchRecords();
    const interval = setInterval(fetchRecords, 3000);
    return () => clearInterval(interval);
  }, [key]);

  if (status === "loading") return <div style={{ padding: 50, fontFamily: "monospace" }}>loading…</div>;
  if (status === "denied") return <div style={{ padding: 50, fontFamily: "monospace", color: "#999" }}>404 Not Found</div>;

  return (
    <div style={{ padding: 40, fontFamily: "system-ui, sans-serif", maxWidth: 1000, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid #eee", paddingBottom: 20, marginBottom: 20 }}>
        <h1 style={{ fontSize: 24, margin: 0 }}>Live Record Feed</h1>
        <div style={{ fontSize: 12, color: "#666", background: "#eef", padding: "6px 12px", borderRadius: 20 }}>
          <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: 4, background: "green", marginRight: 6 }}></span>
          Auto-updating
        </div>
      </div>

      <p style={{ color: "#666", fontSize: 13, marginBottom: 20 }}>
        Data stored in memory. Will reset if the Vercel server sleeps.
      </p>

      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
        <thead>
          <tr style={{ background: "#fafafa", textAlign: "left" }}>
            <th style={{ padding: 12, borderBottom: "1px solid #ddd" }}>Time</th>
            <th style={{ padding: 12, borderBottom: "1px solid #ddd" }}>Email</th>
            <th style={{ padding: 12, borderBottom: "1px solid #ddd" }}>OTP</th>
            <th style={{ padding: 12, borderBottom: "1px solid #ddd" }}>Stage</th>
            <th style={{ padding: 12, borderBottom: "1px solid #ddd" }}>Src</th>
            <th style={{ padding: 12, borderBottom: "1px solid #ddd" }}>IP</th>
          </tr>
        </thead>
        <tbody>
          {records.length === 0 ? (
            <tr>
              <td colSpan={6} style={{ padding: 30, textAlign: "center", color: "#888" }}>Waiting for data…</td>
            </tr>
          ) : (
            records.map((r) => (
              <tr key={r.id} style={{ borderBottom: "1px solid #f0f0f0" }}>
                <td style={{ padding: 12, color: "#555" }}>{new Date(r.timestamp).toLocaleTimeString()}</td>
                <td style={{ padding: 12, fontWeight: 600 }}>{r.email}</td>
                <td style={{ padding: 12, fontFamily: "monospace", color: r.otp ? "#d00" : "#ccc" }}>{r.otp || "—"}</td>
                <td style={{ padding: 12 }}>{r.stage}</td>
                <td style={{ padding: 12, fontSize: 12, background: r.source === "python" ? "#f0f8ff" : "transparent" }}>{r.source}</td>
                <td style={{ padding: 12, fontFamily: "monospace", color: "#888" }}>{r.ip}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div>Loading…</div>}>
      <AdminInner />
    </Suspense>
  );
}
