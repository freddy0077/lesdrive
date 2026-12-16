import { createHmac } from "node:crypto";
import { validate } from "@/lib/interest";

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
  const url = process.env.SUPABASE_URL,
    key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const unavailable = () => json({}, { status: 503 });
  if (!url || !key) return unavailable();
  // Vercel replaces the client IP header at its edge. On other hosts require a trusted proxy.
  const ip =
    headers
      .get(process.env.VERCEL ? "x-vercel-forwarded-for" : "x-real-ip")
      ?.split(",")[0]
      .trim() || "local";
  const visitor = createHmac("sha256", key).update(ip).digest("hex");
  try {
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
    if (!result.ok) return unavailable();
    const saved = await result.json();
    if (saved === false) return json({}, { status: 429 });
    if (saved !== true) return unavailable();
    return json({ ok: true });
  } catch {
    return unavailable();
  }
}
