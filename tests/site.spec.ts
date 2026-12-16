import { expect, test } from "@playwright/test";
test("navigation, carousel, audience selection and partner signup", async ({
  page,
  isMobile,
}) => {
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("link", { name: "Services", exact: true }).click();
  await page.getByRole("button", { name: "Next service" }).click();
  await expect(
    page.getByRole("button", { name: "Previous service" }),
  ).toBeEnabled();
  await page.getByRole("link", { name: "Register your interest" }).click();
  await expect(page.getByLabel("Role")).toBeVisible();
  await page.getByLabel("Full name").fill("Test partner");
  await page.getByLabel("Phone").fill("024 123 4567");
  await page.getByRole("button", { name: "Customer" }).click();
  await expect(page.getByLabel("Role")).toHaveCount(0);
  await expect(page.getByLabel("Full name")).toHaveValue("Test partner");
  await page.getByRole("button", { name: "Partner" }).click();
  await page.getByLabel("Role").selectOption("Driver");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Register your interest" }).click();
  await expect(page.getByRole("status")).toContainText("next steps");
});
test("customer validation, retry and stored success", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Join the waitlist" }).first().click();
  const submit = page.getByRole("button", { name: "Join the waitlist" });
  await submit.click();
  await expect(page.getByLabel("Full name")).toBeFocused();
  await page.getByLabel("Full name").fill("Example");
  await page.getByLabel("Email", { exact: true }).fill("test@example.org");
  await page.getByRole("checkbox").check();
  await page.route(
    "**/api/interest",
    (route) => route.fulfill({ status: 503 }),
    { times: 1 },
  );
  await submit.click();
  await expect(page.locator("form").getByRole("alert")).toContainText(
    "try again",
  );
  await expect(page.getByLabel("Full name")).toHaveValue("Example");
  await submit.click();
  await expect(page.getByRole("status")).toContainText("launches");
});
test("no horizontal overflow and privacy is reachable", async ({ page }) => {
  await page.goto("/");
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 840 });
    expect(
      await page.evaluate(() => document.body.scrollWidth),
    ).toBeLessThanOrEqual(width);
  }
  await page.locator("footer").getByText("Privacy notice").click();
  await expect(
    page.getByRole("heading", { name: "Privacy notice" }),
  ).toBeVisible();
});
