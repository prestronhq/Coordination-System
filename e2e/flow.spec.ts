import { expect, test } from "@playwright/test";
import { ACCOUNTS, signIn } from "./helpers";

// One update, followed from the officer's pen to the public page.
test.describe.serial("an update from sending to publishing", () => {
  const title = `E2E pole down near Aromo market ${Date.now()}`;
  let id = "";

  test("the officer sends an update, and it waits for review", async ({ page, request }) => {
    await signIn(page, ACCOUNTS.electricity);
    await expect(page).toHaveURL(/\/officer\/electricity$/);

    await page.getByRole("link", { name: "Send an update" }).first().click();
    await page.getByLabel("Update type").selectOption("Power outage");
    await page.getByLabel("Title").fill(title);
    await page.getByLabel("Location").fill("Aromo market");
    await page.getByLabel("Description").fill("A pole is down and 40 households have no power.");
    await page.getByText("High", { exact: true }).click();
    await page.getByRole("button", { name: "Send for review" }).click();

    await expect(page).toHaveURL(/\/officer\/electricity\/update\/.+/);
    id = page.url().split("/").pop()!;
    await expect(page.getByRole("heading", { name: title })).toBeVisible();
    await expect(page.getByText("Waiting for review")).toBeVisible();

    // Not public yet
    expect((await request.get(`/bulletin/${id}`)).status()).toBe(404);
  });

  test("the administrator asks for a correction", async ({ page, request }) => {
    await signIn(page, ACCOUNTS.admin);
    await page.goto("/admin/review");
    await page.getByRole("link", { name: new RegExp(title) }).click();
    await expect(page).toHaveURL(new RegExp(`/admin/review/${id}$`));

    await page.getByText("Ask for a correction", { exact: true }).click();
    // The reason is required
    await page.getByRole("button", { name: "Send back to the officer" }).click();
    await expect(page.getByText("Tell the officer why first.")).toBeVisible();
    await page.getByLabel("What should the officer change?").fill("Which market? Name the parish.");
    await page.getByRole("button", { name: "Send back to the officer" }).click();
    await expect(page).toHaveURL(/\/admin\/review$/);

    expect((await request.get(`/bulletin/${id}`)).status()).toBe(404);
  });

  test("the officer corrects it", async ({ page, request }) => {
    await signIn(page, ACCOUNTS.electricity);
    await expect(page.getByRole("heading", { name: /Needs your correction/ })).toBeVisible();
    await page.getByRole("link", { name: new RegExp(title) }).click();
    await expect(page.getByText("Which market? Name the parish.")).toBeVisible();

    await page.getByRole("link", { name: "Correct this update" }).click();
    await page.getByLabel(/Parish/).fill("Aromo Parish");
    await page.getByRole("button", { name: "Send correction" }).click();
    await expect(page).toHaveURL(new RegExp(`/officer/electricity/update/${id}$`));
    await expect(page.getByText("Waiting for review")).toBeVisible();

    // Back with the administrator, and still not public
    expect((await request.get(`/bulletin/${id}`)).status()).toBe(404);
  });

  test("the administrator publishes it, and the public can read it", async ({ page, request }) => {
    await signIn(page, ACCOUNTS.admin);
    await page.goto(`/admin/review/${id}`);
    await page.getByText("Publish", { exact: true }).click();
    await page.getByRole("button", { name: "Publish this update" }).click();
    await expect(page).toHaveURL(/\/admin\/review$/);

    // The public site, with nobody signed in
    const notice = await request.get(`/bulletin/${id}`);
    expect(notice.status()).toBe(200);
    expect(await notice.text()).toContain("Aromo Parish");

    await page.context().clearCookies();
    await page.goto("/bulletin");
    await expect(page.getByRole("link", { name: new RegExp(title) })).toBeVisible();
    await page.goto(`/bulletin?q=${encodeURIComponent("Aromo market ")}`);
    await expect(page.getByRole("link", { name: new RegExp(title) })).toBeVisible();
  });

  test("a decided update cannot be decided again", async ({ context }) => {
    const res = await context.request.post("/api/auth", { data: ACCOUNTS.admin });
    expect(res.status()).toBe(200);
    const again = await context.request.post(`/api/admin/updates/${id}/review`, {
      data: { action: "reject", comment: "Changed my mind" },
    });
    expect(again.status()).toBe(409);
  });
});
