import { expect, test } from "@playwright/test";

test.describe("mobile menu", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("opens as a modal, traps focus, closes on Escape and restores focus", async ({ page }) => {
    await page.goto("/");
    // the toggle's name changes Menu → Close, so locate it by its relationship to the dialog
    const toggle = page.locator("button[aria-controls]");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    const dialog = page.getByRole("dialog", { name: "Site menu" });
    await expect(dialog).toBeVisible();
    // first link receives focus
    await expect(dialog.getByRole("link").first()).toBeFocused();
    // page behind is inert
    expect(await page.locator("main#main").evaluate((el) => (el as HTMLElement).inert)).toBe(true);
    // scroll is locked
    expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe("hidden");

    // Tab through everything: focus never leaves the header/menu
    for (let i = 0; i < 20; i++) {
      await page.keyboard.press("Tab");
      const inHeader = await page.evaluate(() => !!document.activeElement?.closest("[data-site-header]"));
      expect(inHeader).toBe(true);
    }

    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toBeFocused();
    expect(await page.locator("main#main").evaluate((el) => (el as HTMLElement).inert)).toBe(false);
  });

  test("navigating from the menu closes it", async ({ page }) => {
    await page.goto("/");
    const toggle = page.locator("button[aria-controls]");
    await toggle.click();
    await page.getByRole("dialog").getByRole("link", { name: /Work/ }).click();
    await expect(page).toHaveURL(/\/work$/);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
  });
});

test.describe("project brief form", () => {
  test("shows a focused error summary and inline errors, then succeeds", async ({ page }) => {
    await page.goto("/contact");
    await page.getByRole("button", { name: "Send project brief" }).click();

    // (Next's route announcer is also role="alert", so match the summary by its text)
    const summary = page.getByRole("alert").filter({ hasText: "Please check" });
    await expect(summary).toBeVisible();
    await expect(summary).toBeFocused();
    await expect(page.locator("#name")).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#name-error")).toBeVisible();
    await expect(page.locator("#name")).toHaveAttribute("aria-describedby", /name-error/);

    await page.locator("#name").fill("Alex Rivera");
    await page.locator("#email").fill("alex@example.com");
    await page.locator("#location").fill("Mill Valley");
    await page.getByText("Renovation", { exact: true }).click();
    await page.locator("#message").fill("A 1950s house on a steep lot with views to Mt. Tam. We'd like to add a bedroom.");
    await page.getByRole("button", { name: "Send project brief" }).click();

    await expect(page.getByRole("status")).toContainText("Thank you");
  });

  test("honeypot submissions are silently accepted", async ({ page }) => {
    await page.goto("/contact");
    await page.locator("#website").evaluate((el) => ((el as HTMLInputElement).value = "spam"));
    await page.getByRole("button", { name: "Send project brief" }).click();
    await expect(page.getByRole("status")).toContainText("Thank you");
  });
});

test("work filter updates the list and announces the count", async ({ page }) => {
  await page.goto("/work");
  await page.getByRole("button", { name: "Renovations" }).click();
  await expect(page.getByRole("button", { name: "Renovations" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText(/Showing 9 of 25/)).toBeVisible();
});

test("work index view lists every project as a table row with a link", async ({ page }) => {
  await page.goto("/work");
  await page.getByRole("button", { name: "Index" }).click();
  const table = page.getByRole("table", { name: /Project index/ });
  await expect(table.locator("tbody tr")).toHaveCount(25);
  await table.getByRole("link", { name: "Olema Farmhouse" }).click();
  await expect(page).toHaveURL(/\/work\/olema-farmhouse$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Olema Farmhouse");
});
