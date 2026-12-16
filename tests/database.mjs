import { PGlite } from "@electric-sql/pglite";
import { readFile, readdir } from "node:fs/promises";

export async function database() {
  const db = new PGlite();
  await db.exec(
    "create role anon; create role authenticated; create role service_role;",
  );
  const dir = new URL("../supabase/migrations/", import.meta.url);
  for (const file of (await readdir(dir))
    .filter((name) => name.endsWith(".sql"))
    .sort()) {
    await db.exec(await readFile(new URL(file, dir), "utf8"));
  }
  return db;
}
export async function save(db, entry, visitor) {
  const result = await db.query(
    "select public.register_interest($1::jsonb,$2) as saved",
    [JSON.stringify(entry), visitor],
  );
  return result.rows[0].saved;
}
