import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { saveLocal, readLocal } from "../lib/sqlite.ts";
import { validate } from "../lib/interest.ts";

const customer = validate({
  name: "Demo",
  email: "example@example.org",
  audience: "customer",
  consent: true,
}).entry;

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), "lesdrive-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, "private", "signups.sqlite");
  return {
    file,
    save: (entry, ip = "192.0.2.1") => saveLocal(entry, ip, file),
  };
}

test("SQLite keeps the first signup per contact and audience across connections", (t) => {
  const { save, file } = fixture(t);
  const phone = "+233241234567";
  assert.equal(save(customer), true);
  assert.equal(save({ ...customer, name: "Changed" }), true);
  save({ ...customer, email: null, phone });
  save({ ...customer, email: "different@example.org", phone });
  save({
    ...customer,
    audience: "partner",
    partner_role: "Driver",
    vehicle_category: "Bus",
    operating_area: "Tema",
  });
  const db = new DatabaseSync(file, { readOnly: true });
  t.after(() => db.close());
  const rows = db.prepare("SELECT * FROM interest_signups").all();
  assert.equal(rows.length, 3);
  assert.ok(
    rows.every(
      (row) =>
        row.name === "Demo" && row.consented_at && row.notice_version === "1",
    ),
  );
  const partner = rows.find((row) => row.audience === "partner");
  assert.equal(partner.partner_role, "Driver");
  assert.equal(partner.vehicle_category, "Bus");
  assert.equal(partner.operating_area, "Tema");
});

test("SQLite persists network limits, expires them and rolls back failed inserts", (t) => {
  const { save, file } = fixture(t);
  assert.throws(
    () => save({ ...customer, audience: "partner" }),
    /CHECK constraint/,
  );
  for (let i = 0; i < 10; i++) assert.equal(save(customer), true);
  const next = { ...customer, email: "second@example.org" };
  assert.equal(save(next), false);
  const db = new DatabaseSync(file);
  t.after(() => db.close());
  assert.equal(
    db.prepare("SELECT count(*) AS n FROM interest_signups").get().n,
    1,
  );
  assert.match(
    db.prepare("SELECT fingerprint FROM signup_limits").get().fingerprint,
    /^[a-f0-9]{64}$/,
  );
  assert.equal(save(next, "192.0.2.2"), true);
  db.exec("UPDATE signup_limits SET expires_at=0");
  assert.equal(save(customer), true);
});

test("SQLite rejects a path in the site's public directory", () => {
  assert.throws(
    () => saveLocal(customer, "local", "public/signup.sqlite"),
    /outside public/,
  );
});

test("dashboard can open an empty store and reads only dashboard fields, newest first", (t) => {
  const { file, save } = fixture(t);
  assert.deepEqual(readLocal(file), []);
  save(customer);
  save({ ...customer, email: "newest@example.org" });
  const rows = readLocal(file);
  assert.equal(rows[0].email, "newest@example.org");
  assert.match(rows[0].created_at, /Z$/);
  assert.equal(rows[0].consented_at, undefined);
});
