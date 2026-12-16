import "server-only";
import type { Signup } from "@/lib/interest";
import { remoteStore } from "@/lib/signup-store";

export async function registrations(): Promise<Signup[]> {
  const remote = remoteStore();
  if (!remote) {
    const { readLocal } = await import("@/lib/sqlite");
    return readLocal();
  }
  const url = new URL(remote.url + "/rest/v1/interest_signups");
  url.searchParams.set(
    "select",
    "id,created_at,audience,name,email,phone,partner_role,vehicle_category,operating_area",
  );
  url.searchParams.set("order", "created_at.desc,id.desc");
  url.searchParams.set("limit", "500");
  const rows: Signup[] = [];
  // Respect the project's REST row limit even if it is lower than our batch size.
  for (;;) {
    url.searchParams.set("offset", String(rows.length));
    const response = await fetch(url, {
      headers: { ...remote.headers, Prefer: "count=exact" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("Unable to read registrations");
    const batch: Signup[] = await response.json();
    const total = Number(response.headers.get("content-range")?.split("/")[1]);
    if (!Number.isSafeInteger(total))
      throw new Error("Missing registration count");
    rows.push(...batch);
    if (!batch.length || rows.length >= total) return rows;
  }
}
