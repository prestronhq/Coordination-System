import { expect, test } from "@playwright/test";
import { ACCOUNTS, newUpdate, signInQuietly } from "./helpers";

test.describe("only approved updates are public", () => {
  test("a pending update is hidden at its address, in the list and in search", async ({ browser, request }) => {
    const word = `Hidden${Date.now()}`;
    const officer = await browser.newContext();
    await signInQuietly(officer, ACCOUNTS.electricity);
    const sent = await officer.request.post("/api/updates", { data: newUpdate(`Pending ${word} outage`) });
    const { id } = await sent.json();

    // Nobody signed in
    expect((await request.get(`/bulletin/${id}`)).status()).toBe(404);
    const list = await (await request.get("/bulletin")).text();
    expect(list).not.toContain(word);
    const search = await (await request.get(`/bulletin?q=${word}`)).text();
    expect(search).not.toContain(`Pending ${word}`);
    expect(search).toContain("Nothing found");

    // The officer who wrote it is still the public: the public address stays closed
    const asOfficer = await officer.request.get(`/bulletin/${id}`);
    expect(asOfficer.status()).toBe(404);

    // A returned update is also closed
    const admin = await browser.newContext();
    await signInQuietly(admin, ACCOUNTS.admin);
    const returned = await admin.request.post(`/api/admin/updates/${id}/review`, {
      data: { action: "needs_correction", comment: "Add the parish." },
    });
    expect(returned.status()).toBe(200);
    expect((await request.get(`/bulletin/${id}`)).status()).toBe(404);

    // And a rejected one
    const rejected = await admin.request.post(`/api/admin/updates/${id}/review`, {
      data: { action: "reject", comment: "Duplicate." },
    });
    expect(rejected.status()).toBe(200);
    expect((await request.get(`/bulletin/${id}`)).status()).toBe(404);

    await officer.close();
    await admin.close();
  });

  test("the seeded waiting updates are not on the public site", async ({ browser, request }) => {
    const admin = await browser.newContext();
    await signInQuietly(admin, ACCOUNTS.admin);
    const all = await (await admin.request.get("/api/updates?status=pending")).json();
    expect(all.length).toBeGreaterThan(0);
    for (const u of all.slice(0, 5)) {
      expect((await request.get(`/bulletin/${u.id}`)).status()).toBe(404);
    }
    await admin.close();
  });
});

test.describe("what an officer sends is checked on the server", () => {
  test("refuses empty, too long and made-up values", async ({ browser }) => {
    const ctx = await browser.newContext();
    await signInQuietly(ctx, ACCOUNTS.electricity);
    const send = (body: object) => ctx.request.post("/api/updates", { data: body });
    expect((await send(newUpdate(""))).status()).toBe(400);
    expect((await send(newUpdate("x".repeat(151)))).status()).toBe(400);
    expect((await send(newUpdate("Fine", { priority: "<script>" }))).status()).toBe(400);
    expect((await send(newUpdate("Fine", { sectorFields: { type: "Made-up type" } }))).status()).toBe(400);
    expect((await send(newUpdate("Fine", { sectorFields: {} }))).status()).toBe(400); // the type is required
    expect((await send(newUpdate("Fine"))).status()).toBe(201);
    await ctx.close();
  });
});

test.describe("paging", () => {
  test("keeps the filters in the address", async ({ browser }) => {
    const officer = await browser.newContext();
    await signInQuietly(officer, ACCOUNTS.electricity);
    for (let i = 1; i <= 22; i++) {
      const r = await officer.request.post("/api/updates", { data: newUpdate(`E2E paging sample ${i}`) });
      expect(r.status()).toBe(201);
    }
    await officer.close();

    const admin = await browser.newContext();
    await signInQuietly(admin, ACCOUNTS.admin);
    const page = await admin.newPage();
    await page.goto("/admin/search?sector=electricity&status=pending");
    await expect(page.getByText("Page 1 of 2")).toBeVisible();
    const older = page.getByRole("link", { name: /Older/ });
    expect(await older.getAttribute("href")).toContain("sector=electricity");
    expect(await older.getAttribute("href")).toContain("status=pending");
    expect(await older.getAttribute("href")).toContain("page=2");
    await older.click();
    await expect(page).toHaveURL(/page=2/);
    await expect(page.getByText("Page 2 of 2")).toBeVisible();
    // Past the end shows the last page, not an empty one
    await page.goto("/admin/search?sector=electricity&status=pending&page=99");
    await expect(page.getByText(/Page 2 of 2/)).toBeVisible();
    await admin.close();
  });
});
