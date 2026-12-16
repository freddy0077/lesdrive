import { expect, test } from "@playwright/test";

test("navigation, route examples and FAQs", async ({ page, isMobile }) => {
  await page.goto("/");
  if (isMobile) await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("link", { name: "How it works" }).click();
  await expect(page).toHaveURL(/#how$/);
  const trip = page.getByRole("figure");
  await expect(trip).toContainText("East Legon");
  await page.getByRole("button", { name: "Next example" }).click();
  await expect(trip).toContainText("Church outing");
  await page.getByRole("button", { name: "Previous example" }).click();
  await expect(trip).toContainText("Wedding guests");
  await page.getByRole("button", { name: "Previous example" }).click();
  await expect(trip).toContainText("Company retreat");
  await page.getByText("Can I book a trip now?").click();
  await expect(page.getByText(/There’s no charge/)).toBeVisible();
});

test("partner registration uses the right fields and keeps the spam trap hidden", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Register your interest" }).click();
  const dialog = page.getByRole("dialog", { name: "Partner with us" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('input[name="website"]')).toBeHidden();
  await page.getByLabel("Full name").fill("Test partner");
  await page.getByLabel("Email or phone number").fill("024 123 4567");
  await page.getByLabel("Role").selectOption("Driver");
  await page.getByRole("checkbox").check();
  const request = page.waitForRequest("**/api/interest");
  await page.getByRole("button", { name: "Register your interest" }).click();
  expect((await request).postDataJSON()).toMatchObject({
    phone: "024 123 4567",
    audience: "partner",
    partner_role: "Driver",
  });
  await expect(page.getByRole("status")).toContainText("next steps");
});

test("deep links, keyboard dismissal and switching with fresh consent", async ({
  page,
}) => {
  await page.goto("/#partner-signup");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByLabel("Full name").fill("Demo");
  await page.getByRole("checkbox").check();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("link", { name: "Join the waitlist" }).first().click();
  await expect(page.getByLabel("Role")).toHaveCount(0);
  await expect(page.getByLabel("Full name")).toHaveValue("Demo");
  await expect(page.getByRole("checkbox")).not.toBeChecked();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("customer validation, retry and stored success", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Join the waitlist" }).first().click();
  const submit = page.getByRole("button", { name: "Join the waitlist" });
  await submit.click();
  await expect(page.getByLabel("Full name")).toBeFocused();
  await page.getByLabel("Full name").fill("Example");
  await page.getByLabel("Email or phone number").fill("test@example.org");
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

test("footer links to upcoming lesdrive profiles", async ({ page }) => {
  await page.goto("/");
  const socials = page.getByRole("region", { name: "Social media" });
  await expect(socials).toContainText("Coming soon · @lesdrive");
  const profiles = {
    Instagram: "https://www.instagram.com/lesdrive/",
    Facebook: "https://www.facebook.com/lesdrive",
    TikTok: "https://www.tiktok.com/@lesdrive",
    X: "https://x.com/lesdrive",
    YouTube: "https://www.youtube.com/@lesdrive",
    LinkedIn: "https://www.linkedin.com/company/lesdrive/",
  };
  for (const [name, url] of Object.entries(profiles)) {
    const link = socials.getByRole("link", {
      name: name + " (opens in a new tab)",
      exact: true,
    });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", url);
    await expect(link).toHaveAttribute("target", "_blank");
  }
});

test("no horizontal overflow and privacy is reachable", async ({ page }) => {
  await page.goto("/");
  for (const width of [320, 360, 390, 760, 768, 1024, 1440]) {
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
