import { expect, test } from "@playwright/test";

test("league simulator completes the 55-match round robin", async ({
  page,
}) => {
  await page.goto("/simulation/league/all");
  await expect(
    page.getByRole("button", { name: "Simulate round 1" }),
  ).toBeVisible({ timeout: 30_000 });

  await page.getByRole("button", { name: "Simulate league" }).click();
  await expect(page.getByText("55/55")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("Champion")).toBeVisible();
  await expect(page.getByText("Thailand").first()).toBeVisible();
});

test("tiered league simulator completes both Elite and Challenger round robins", async ({
  page,
}) => {
  await page.goto("/simulation/league/tier");
  await expect(
    page.getByRole("button", { name: "Simulate round 1" }),
  ).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("Elite").first()).toBeVisible();
  await expect(page.getByText("Challenger").first()).toBeVisible();

  await page.getByRole("button", { name: "Simulate league" }).click();
  await expect(page.getByText("25/25")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("Thailand").first()).toBeVisible();
  await expect(page.getByText("Myanmar").first()).toBeVisible();
});

test("league format chooser links to all and tier types", async ({ page }) => {
  await page.goto("/simulation/league");
  await expect(
    page.getByRole("heading", { name: "Choose a league type" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: /All/ })).toHaveAttribute(
    "href",
    "/simulation/league/all",
  );
  await expect(page.getByRole("link", { name: /Tier/ })).toHaveAttribute(
    "href",
    "/simulation/league/tier",
  );
});

test("cup format chooser links to single and double elimination", async ({
  page,
}) => {
  await page.goto("/simulation/cup");
  await expect(
    page.getByRole("heading", { name: "Choose a cup type" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Single elimination/ }),
  ).toHaveAttribute("href", "/simulation/cup/single");
  await expect(
    page.getByRole("link", { name: /Double elimination/ }),
  ).toHaveAttribute("href", "/simulation/cup/double");
});

test("double-elimination cup completes winners and losers brackets", async ({
  page,
}) => {
  await page.goto("/simulation/cup/double");
  await expect(
    page.getByRole("button", { name: "Simulate Preliminary round" }),
  ).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("Winners bracket")).toBeVisible();
  await expect(page.getByText("Losers bracket")).toBeVisible();
  await expect(page.getByText("Bracket reset").first()).toBeVisible();

  await page.getByRole("button", { name: "Simulate cup" }).click();
  await expect(page.getByText("17/17")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("Complete")).toBeVisible();
  await expect(page.getByText("Thailand").first()).toBeVisible();
  await expect(page.getByText("If needed").first()).toBeVisible();
});

test("cup simulator completes the preliminary-to-final bracket", async ({
  page,
}) => {
  await page.goto("/simulation/cup/single");
  await expect(
    page.getByRole("button", { name: "Simulate Preliminary round" }),
  ).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("Winner preliminary 3").first()).toBeVisible();

  await page.getByRole("button", { name: "Simulate cup" }).click();
  await expect(page.getByText("10/10")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("Complete")).toBeVisible();
  await expect(page.getByText("Singapore").first()).toBeVisible();
});
