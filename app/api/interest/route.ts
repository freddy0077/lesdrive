import { createHmac } from "node:crypto";
import { validate, type Entry } from "@/lib/interest";

export const runtime = "nodejs";

async function save(entry: Entry, ip: string): Promise<boolean> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  // Never silently split live records between providers when configuration
  // is incomplete or a remote request fails.
  if (!url && !key && !process.env.VERCEL) {
    const { saveLocal } = await import("@/lib/sqlite");
    return saveLocal(entry, ip);
  }
  if (!url || !key) throw new Error("Supabase configuration missing");
  const visitor = createHmac("sha256", key).update(ip).digest("hex");
  const result = await fetch(url + "/rest/v1/rpc/register_interest", {
    method: "POST",
    headers: {
      apikey: key,
      ...(key.startsWith("sb_secret_")
        ? {}
        : { Authorization: "Bearer " + key }),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ entry, visitor }),
    signal: AbortSignal.timeout(8000),
  });
  const saved = result.ok ? await result.json() : null;
  if (typeof saved !== "boolean") throw new Error("Supabase save failed");
  return saved;
}

export async function POST(request: Request) {
  const json = Response.json;
  const { headers } = request;
  if (
    headers.get("sec-fetch-site") === "cross-site" ||
    headers.get("content-type")?.split(";")[0] !== "application/json"
  )
    return json({}, { status: 403 });
  if (Number(headers.get("content-length")) > 8192)
    return json({}, { status: 413 });
  const { entry, errors } = validate(await request.json().catch(() => null));
  if (errors) return json({ errors }, { status: 400 });
  // Vercel replaces the client IP header at its edge. On other hosts require a trusted proxy.
  const ip =
    headers
      .get(process.env.VERCEL ? "x-vercel-forwarded-for" : "x-real-ip")
      ?.split(",")[0]
      .trim() || "local";
  try {
    if (!(await save(entry, ip))) return json({}, { status: 429 });
    return json({ ok: true });
  } catch {
    return json({}, { status: 503 });
  }
}
