import { expect, test } from "@playwright/test";

test("shows the bill of table 7", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("bill-total")).toContainText("100,00");
});

test("splits the bill of table 7 between two guests", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("bill-total")).toContainText("100,00");
  await page.getByTestId("split-count").fill("2");
  await page.getByTestId("split-button").click();
  await expect(page.getByTestId("split-shares").locator("li")).toHaveCount(2);
  await expect(page.getByTestId("split-check")).toContainText("100,00");
});
