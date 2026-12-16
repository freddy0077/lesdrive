import { expect, test } from "@playwright/test";

test("only signed-in admins can browse and search both lists", async ({
  page,
  request,
  isMobile,
}) => {
  const suffix = isMobile ? "mobile" : "desktop";
  const email = suffix + "@example.org";
  for (const audience of ["customer", "partner"]) {
    const response = await request.post("/api/interest", {
      data: {
        audience,
        name: "Sample " + audience + " " + suffix,
        email,
        consent: true,
        ...(audience === "partner"
          ? {
              partner_role: "Vehicle owner",
              vehicle_category: "Passenger van",
              operating_area: "Tema",
            }
          : {}),
      },
      headers: { "x-real-ip": isMobile ? "192.0.2.20" : "192.0.2.21" },
    });
    expect(response.ok()).toBe(true);
  }
  const signedOut = await page.goto("/admin");
  expect(signedOut?.headers()["cache-control"]).toContain("no-store");
  expect(await signedOut?.text()).not.toContain(email);
  const password = page.getByLabel("Password");
  const login = page.getByRole("button", { name: "Sign in" });
  await password.fill("incorrect");
  await login.click();
  await expect(page.getByText(/Incorrect password/)).toBeVisible();
  await password.fill("lesdrive-browser-test-only");
  await login.click();
  const list = page.getByRole("table");
  await expect(list).toBeVisible();
  const search = page.getByRole("searchbox");
  await search.fill(email);
  await expect(list).toContainText("Sample customer " + suffix);
  await expect(list).not.toContainText("Sample partner");
  await page.getByRole("button", { name: /Partners/ }).click();
  await search.fill(email);
  await expect(list).toContainText("Sample partner " + suffix);
  await expect(list).toContainText("Vehicle owner");
  await expect(list).toContainText("Passenger van");
  await expect(list).toContainText("Tema");
  await expect(list).not.toContainText("Sample customer");
  expect(
    await page.evaluate(() => document.body.scrollWidth),
  ).toBeLessThanOrEqual(page.viewportSize()!.width);
  await search.fill("not a registration");
  await expect(page.getByText("No matches")).toBeVisible();
  await page.getByRole("button", { name: "Clear search" }).click();
  await expect(list).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(login).toBeVisible();
  await page.reload();
  await expect(login).toBeVisible();
  await expect(page.locator("body")).not.toContainText(email);
});
