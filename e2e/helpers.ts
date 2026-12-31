import { expect, type BrowserContext, type Page } from "@playwright/test";

export const ACCOUNTS = {
  admin: { username: "admin", password: "admin123" },
  electricity: { username: "electricity.officer", password: "demo123" },
  roads: { username: "roads.officer", password: "demo123" },
} as const;

/** Signs in through the sign-in page, the way a person does. */
export async function signIn(page: Page, who: { username: string; password: string }) {
  await page.goto("/login");
  await page.getByLabel("Username").fill(who.username);
  await page.getByLabel("Password", { exact: true }).fill(who.password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).not.toHaveURL(/\/login/);
}

/** Signs in without the page, for tests about the server's answers. */
export async function signInQuietly(context: BrowserContext, who: { username: string; password: string }) {
  const res = await context.request.post("/api/auth", { data: who });
  expect(res.status()).toBe(200);
}

export function newUpdate(title: string, overrides: Record<string, unknown> = {}) {
  return {
    title,
    description: "Details for the end-to-end test.",
    location: "Aromo Sub-County",
    priority: "medium",
    sectorKey: "electricity",
    sectorFields: { type: "Power outage" },
    ...overrides,
  };
}
