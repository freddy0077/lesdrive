import { createHmac, randomUUID } from "node:crypto";
import { mkdirSync, existsSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { Entry, Signup } from "./interest.ts";

const schema = `
  CREATE TABLE IF NOT EXISTS interest_signups (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    audience TEXT NOT NULL CHECK (audience IN ('customer','partner')),
    name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 100),
    email TEXT,
    phone TEXT,
    partner_role TEXT,
    vehicle_category TEXT,
    operating_area TEXT,
    consented_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    notice_version TEXT NOT NULL,
    CHECK (email IS NOT NULL OR phone IS NOT NULL),
    CHECK ((audience='partner' AND partner_role IS NOT NULL) OR
           (audience='customer' AND partner_role IS NULL AND vehicle_category IS NULL AND operating_area IS NULL)),
    UNIQUE (audience,email),
    UNIQUE (audience,phone)
  ) STRICT;

  CREATE TABLE IF NOT EXISTS signup_limits (
    fingerprint TEXT PRIMARY KEY,
    expires_at INTEGER NOT NULL,
    attempts INTEGER NOT NULL
  ) STRICT;
  CREATE INDEX IF NOT EXISTS limit_expiry ON signup_limits (expires_at);

  CREATE TABLE IF NOT EXISTS rate_limit_secret (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    secret BLOB NOT NULL
  ) STRICT;
  INSERT INTO rate_limit_secret (id,secret) VALUES (1,randomblob(32))
    ON CONFLICT(id) DO NOTHING;
`;

function databasePath(
  path = process.env.SQLITE_PATH || ".local/lesdrive.sqlite",
) {
  // This path holds private runtime data and must stay out of build traces.
  const file = resolve(/* turbopackIgnore: true */ path);
  if (file.startsWith(resolve("public") + sep))
    throw new Error("The signup database must be outside public.");
  return file;
}

export function readLocal(path?: string) {
  const file = databasePath(path);
  if (!existsSync(file)) return [];
  const db = new DatabaseSync(file, { readOnly: true });
  try {
    return db
      .prepare(
        `SELECT id, audience, name, email, phone, partner_role, vehicle_category, operating_area,
      strftime('%Y-%m-%dT%H:%M:%SZ',created_at) as created_at
      FROM interest_signups ORDER BY created_at DESC, rowid DESC`,
      )
      .all()
      .map((row) => ({ ...row })) as Signup[];
  } finally {
    db.close();
  }
}

// One short transaction per submission. All server processes share the same
// rate limit and deduplication rules, including across restarts.
export function saveLocal(entry: Entry, ip: string, path?: string) {
  const file = databasePath(path);
  mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(file);
  try {
    db.exec("PRAGMA busy_timeout = 3000; BEGIN IMMEDIATE;");
    db.exec(schema);
    const { secret } = db
      .prepare("SELECT secret FROM rate_limit_secret WHERE id=1")
      .get() as { secret: Uint8Array };
    const visitor = createHmac("sha256", secret).update(ip).digest("hex");
    db.exec("DELETE FROM signup_limits WHERE expires_at <= unixepoch()");
    const { attempts } = db
      .prepare(
        `
      INSERT INTO signup_limits (fingerprint,expires_at,attempts)
      VALUES (?,unixepoch()+600,1)
      ON CONFLICT(fingerprint) DO UPDATE SET attempts=attempts+1
      RETURNING attempts
    `,
      )
      .get(visitor) as { attempts: number };

    if (attempts <= 10) {
      db.prepare(
        `
        INSERT INTO interest_signups
          (id, audience, name, email, phone, partner_role, vehicle_category, operating_area, notice_version)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, '1')
        ON CONFLICT(audience,email) DO NOTHING
        ON CONFLICT(audience,phone) DO NOTHING
      `,
      ).run(
        randomUUID(),
        entry.audience,
        entry.name,
        entry.email,
        entry.phone,
        entry.partner_role,
        entry.vehicle_category,
        entry.operating_area,
      );
    }
    db.exec("COMMIT");
    return attempts <= 10;
  } finally {
    // Closing also rolls back any transaction that failed before commit.
    db.close();
  }
}
