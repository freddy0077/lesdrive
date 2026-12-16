import "server-only";
import {
  createHmac,
  randomBytes,
  timingSafeEqual,
  createHash,
} from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

const cookieName = "lesdrive_admin";
const lifetime = 8 * 60 * 60;
const attempts = new Map<string, { count: number; until: number }>();

function adminPassword() {
  const password = process.env.ADMIN_PASSWORD;
  return password && password.length >= 16 ? password : null;
}

function signature(value: string, key: string) {
  return createHmac("sha256", key)
    .update("admin:" + value)
    .digest("hex");
}

export async function session() {
  const token = (await cookies()).get(cookieName)?.value;
  const password = adminPassword();
  if (!password) return { configured: false, expires: 0 };
  if (token && /^\d{13}\.[0-9a-f]{32}\.[0-9a-f]{64}$/.test(token)) {
    const [expires, nonce, mac] = token.split(".");
    const expected = signature(expires + "." + nonce, password);
    if (
      Number(expires) > Date.now() &&
      timingSafeEqual(Buffer.from(mac), Buffer.from(expected))
    ) {
      return { configured: true, expires: Number(expires) };
    }
  }
  return { configured: true, expires: 0 };
}

export async function signIn(data: FormData) {
  "use server";
  const password = adminPassword();
  if (!password) redirect("/admin");
  const h = await headers();
  const ip =
    h.get(process.env.VERCEL ? "x-vercel-forwarded-for" : "x-real-ip") ||
    "local";
  const now = Date.now();
  for (const [id, attempt] of attempts)
    if (attempt.until <= now) attempts.delete(id);
  const limit = attempts.get(ip) ?? { count: 0, until: now + 5 * 60 * 1000 };
  if (limit.count >= 5) redirect("/admin?error=limit");
  const supplied = data.get("password");
  const hash = (value: string) => createHash("sha256").update(value).digest();
  if (
    typeof supplied !== "string" ||
    !timingSafeEqual(hash(password), hash(supplied))
  ) {
    attempts.set(ip, { ...limit, count: limit.count + 1 });
    redirect("/admin?error=password");
  }
  attempts.delete(ip);
  const value =
    String(now + lifetime * 1000) + "." + randomBytes(16).toString("hex");
  const loopback = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(
    h.get("host") ?? "",
  );
  (await cookies()).set(cookieName, value + "." + signature(value, password), {
    maxAge: lifetime,
    path: "/admin",
    httpOnly: true,
    sameSite: "strict",
    secure: !loopback || h.get("x-forwarded-proto") === "https",
  });
  redirect("/admin");
}

export async function signOut() {
  "use server";
  (await cookies()).set(cookieName, "", {
    path: "/admin",
    maxAge: 0,
    httpOnly: true,
    sameSite: "strict",
  });
  redirect("/admin");
}
