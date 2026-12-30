import { expect, test } from "@playwright/test";
import { ACTIVE_SECTORS } from "../lib/sectors";
import { ACCOUNTS, newUpdate, signIn, signInQuietly } from "./helpers";

test.describe("wrong passwords", () => {
  test("the sign-in page says what went wrong and stays put", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Username").fill("admin");
    await page.getByLabel("Password", { exact: true }).fill("not-the-password");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page.getByText("The username or password is wrong")).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
    // Still locked out
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login$/);
  });

  test("the server refuses wrong, empty and malformed sign-ins", async ({ request }) => {
    expect((await request.post("/api/auth", { data: { username: "admin", password: "x" } })).status()).toBe(401);
    expect((await request.post("/api/auth", { data: { username: "nobody", password: "admin123" } })).status()).toBe(401);
    expect((await request.post("/api/auth", { data: { username: "", password: "" } })).status()).toBe(400);
    expect((await request.post("/api/auth", { data: "not json" })).status()).toBe(400);
  });
});

const roadsType = ACTIVE_SECTORS.find((s) => s.key === "roads")!.fields[0].options![0];

test.describe("an officer in the wrong sector", () => {
  test("is sent back to their own sector", async ({ page }) => {
    await signIn(page, ACCOUNTS.roads);
    await page.goto("/officer/electricity");
    await expect(page).toHaveURL(/\/officer\/roads$/);
    await page.goto("/officer/electricity/submit");
    await expect(page).toHaveURL(/\/officer\/roads$/);
    await page.goto("/admin");
    await expect(page).toHaveURL(/\/officer\/roads$/);
  });

  test("cannot send into, read or change another sector's updates", async ({ browser }) => {
    const electricity = await browser.newContext();
    await signInQuietly(electricity, ACCOUNTS.electricity);
    const mine = await electricity.request.post("/api/updates", { data: newUpdate(`E2E own update ${Date.now()}`) });
    expect(mine.status()).toBe(201);
    const { id } = await mine.json();

    const roads = await browser.newContext();
    await signInQuietly(roads, ACCOUNTS.roads);
    // Send into electricity
    expect((await roads.request.post("/api/updates", { data: newUpdate("Not allowed") })).status()).toBe(403);
    // Correct an electricity update
    const roadsBody = newUpdate("Hacked title", { sectorKey: "roads", sectorFields: { type: roadsType } });
    const patch = await roads.request.patch(`/api/updates/${id}`, { data: roadsBody });
    expect(patch.status()).toBe(404);
    // The list only holds the officer's own updates
    const list = await (await roads.request.get("/api/updates")).json();
    expect(list.every((u: { sector: { key: string } }) => u.sector.key === "roads")).toBe(true);
    // The page for it is not theirs either
    const page = await roads.newPage();
    await page.goto(`/officer/electricity/update/${id}`);
    await expect(page).toHaveURL(/\/officer\/roads$/);
    // And officers cannot use the administrator's API
    expect((await roads.request.post(`/api/admin/updates/${id}/review`, { data: { action: "approve" } })).status()).toBe(401);

    await electricity.close();
    await roads.close();
  });

  test("cannot change their own update once it has been sent", async ({ browser }) => {
    const ctx = await browser.newContext();
    await signInQuietly(ctx, ACCOUNTS.electricity);
    const created = await ctx.request.post("/api/updates", { data: newUpdate(`E2E locked ${Date.now()}`) });
    const { id } = await created.json();
    const edit = await ctx.request.patch(`/api/updates/${id}`, { data: newUpdate("Changed after sending") });
    expect(edit.status()).toBe(404);
    await ctx.close();
  });
});

test.describe("administrator pages", () => {
  test("every admin page sends a signed-out visitor to sign in", async ({ page }) => {
    for (const path of ["/admin", "/admin/review", "/admin/search", "/admin/reports", "/admin/review/anything"]) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/login$/);
    }
  });
});

// Known gap, fixed in Phase 4: the session cookie is plain text, so anyone can write one.
// test.fail() keeps this test honest: it passes while the gap exists, and fails the day the
// gap is closed, which is the reminder to delete test.fail().
test("a made-up session cookie is rejected", async ({ browser }) => {
  test.fail(true, "Sessions are not signed yet (Phase 4)");
  const ctx = await browser.newContext();
  await ctx.addCookies([
    { name: "lira_session", value: encodeURIComponent(JSON.stringify({ userId: "user-admin" })), url: "http://localhost:3400" },
  ]);
  const page = await ctx.newPage();
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/login$/);
  await ctx.close();
});
