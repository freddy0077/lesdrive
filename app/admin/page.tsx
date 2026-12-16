import Link from "next/link";
import { Brand } from "@/components/header";
import { ArrowRight, LogOut } from "lucide-react";
import { session, signIn, signOut } from "./auth";
import { registrations } from "./registrations";
import { Dashboard } from "./dashboard";
import styles from "./admin.module.css";

export const metadata = {
  title: "Registrations | LESDRIVE Admin",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { configured, expires } = await session();
  if (!expires) {
    const { error } = await searchParams;
    return (
      <main className={styles.login}>
        <Brand />
        <h1>Admin sign in</h1>
        {configured ? (
          <form action={signIn}>
            <label>
              Password
              <input
                type="password"
                required
                name="password"
                autoComplete="current-password"
              />
            </label>
            {error && (
              <p className="error" role="alert">
                {error === "limit"
                  ? "Too many attempts. Try again in five minutes."
                  : "Incorrect password. Please try again."}
              </p>
            )}
            <button className="btn" type="submit">
              Sign in <ArrowRight size={18} />
            </button>
          </form>
        ) : (
          <p>
            Admin access is disabled. Set a server-side admin password to enable
            it.
          </p>
        )}
        <Link href="/">Back to LESDRIVE</Link>
      </main>
    );
  }
  const rows = await registrations().catch(() => null);
  return (
    <main className={styles.shell}>
      <div className={styles.top}>
        <Brand />
        <form action={signOut}>
          <button className={styles.action} type="submit">
            <LogOut size={17} /> Sign out
          </button>
        </form>
      </div>
      {rows ? (
        <Dashboard rows={rows} expires={expires} />
      ) : (
        <div role="alert">
          <h1>Registrations unavailable</h1>
          <p>
            We couldn’t read the signup database.{" "}
            <a href="/admin" className="underline">
              Try again
            </a>
          </p>
        </div>
      )}
    </main>
  );
}
