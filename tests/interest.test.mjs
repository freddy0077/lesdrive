import { test } from "node:test";
import assert from "node:assert/strict";
import { validate } from "../lib/interest.ts";
import { database, save } from "./database.mjs";
const customer = {
  audience: "customer",
  name: "  Demo User ",
  email: " TEST@Example.org ",
  consent: true,
};
const entry = validate(customer).entry;
test("normalises email, Ghanaian phone and international phone", () => {
  assert.equal(entry.email, "test@example.org");
  assert.equal(entry.name, "Demo User");
  for (const phone of ["024 123 4567", "+233241234567"]) {
    assert.equal(
      validate({ ...customer, email: "", phone }).entry.phone,
      "+233241234567",
    );
  }
  assert.equal(
    validate({ ...customer, phone: "+44 20 7946 0000" }).entry.phone,
    "+442079460000",
  );
});
test("rejects malformed, incomplete and unexpected inputs", () => {
  for (const patch of [
    { name: "" },
    { email: "" },
    { email: "local@" },
    { phone: "1234" },
    { audience: "partner" },
    { consent: "yes" },
    { consent: false },
    { partner_role: "Driver" },
    { website: "spam" },
    { phone: {} },
    { name: "a".repeat(101) },
    { audience: "other" },
  ]) {
    assert.ok(validate({ ...customer, ...patch }).errors);
  }
});
test("migration preserves first signup, separates audiences and enforces access and rate limits", async (t) => {
  const db = await database();
  t.after(() => db.close());
  assert.equal(await save(db, entry, "visitor"), true);
  await save(db, { ...entry, name: "Replace" }, "visitor");
  await save(db, { ...entry, email: null, phone: "+233241234567" }, "visitor");
  await save(
    db,
    { ...entry, email: "another@example.org", phone: "+233241234567" },
    "visitor",
  );
  await save(
    db,
    { ...entry, audience: "partner", partner_role: "Driver" },
    "visitor",
  );
  const { rows } = await db.query("select * from interest_signups");
  assert.equal(rows.length, 3);
  assert.ok(
    rows.every(
      (r) =>
        r.name === "Demo User" && r.consented_at && r.notice_version === "1",
    ),
  );
  assert.equal(rows.filter((r) => r.audience === "partner").length, 1);
  for (let i = 0; i < 5; i++)
    assert.equal(await save(db, entry, "visitor"), true);
  assert.equal(await save(db, entry, "visitor"), false);
  await db.exec(
    "update signup_limits set expires_at=now()-interval '1 minute'",
  );
  assert.equal(await save(db, entry, "visitor"), true);
  for (const role of ["anon", "authenticated"]) {
    await db.exec("set role " + role);
    await assert.rejects(
      db.query("select * from interest_signups"),
      /permission denied/,
    );
    await assert.rejects(save(db, entry, "visitor"), /permission denied/);
    await db.exec("reset role");
  }
  await db.exec("set role service_role");
  assert.equal(await save(db, entry, "visitor"), true);
});
