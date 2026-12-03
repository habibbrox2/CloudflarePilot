import { test, expect } from "@playwright/test";

test.describe("web smoke", () => {
  test("renders the CloudflarePilot shell with no console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(String(error)));

    await page.goto("/");
    await expect(page).toHaveTitle(/CloudflarePilot/);
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1, name: "CloudflarePilot" })).toBeVisible();
    await expect(page.getByRole("region", { name: "Product capabilities" })).toBeVisible();

    // Keyboard order: no positive tabindex values that reorder focus.
    const reordered = await page.evaluate(
      () => document.querySelectorAll('[tabindex]:not([tabindex="0"]):not([tabindex="-1"])').length,
    );
    expect(reordered).toBe(0);

    expect(errors, `console errors:\n${errors.join("\n")}`).toEqual([]);
  });

  test("does not request third-party origins", async ({ page }) => {
    const external: string[] = [];
    page.on("request", (request) => {
      const url = request.url();
      if (!/^https?:/.test(url)) return; // data:, blob:, about:
      const origin = new URL(url).origin;
      const allowed = "http://127.0.0.1:4173";
      if (origin !== allowed) external.push(url);
    });

    await page.goto("/");
    await page.waitForLoadState("networkidle");
    expect(external).toEqual([]);
  });
});
