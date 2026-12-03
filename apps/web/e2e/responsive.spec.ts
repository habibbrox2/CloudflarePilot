import { test, expect } from "@playwright/test";

// Responsive checks across narrow phones, tablets, and desktops. The app must
// never introduce horizontal overflow or hide content.
const VIEWPORTS = [
  { name: "small-phone", width: 320, height: 568 },
  { name: "phone", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1280, height: 800 },
  { name: "wide", width: 1920, height: 1080 },
];

for (const viewport of VIEWPORTS) {
  test(`no horizontal overflow and stable layout at ${viewport.name} (${viewport.width}x${viewport.height})`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    const overflow = await page.evaluate(() => {
      const doc = document.documentElement;
      return {
        scrollWidth: doc.scrollWidth,
        clientWidth: doc.clientWidth,
        bodyScrollWidth: document.body.scrollWidth,
      };
    });

    expect(
      overflow.scrollWidth,
      `document scrollWidth ${overflow.scrollWidth} > clientWidth ${overflow.clientWidth}`,
    ).toBeLessThanOrEqual(overflow.clientWidth + 1);
    expect(overflow.bodyScrollWidth).toBeLessThanOrEqual(overflow.clientWidth + 1);

    // Content must still be readable at the smallest viewport.
    await expect(page.getByRole("heading", { level: 1, name: "CloudflarePilot" })).toBeVisible();
    await expect(page.getByRole("region", { name: "Product capabilities" })).toBeVisible();
  });
}
