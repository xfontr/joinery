import { expect, NOT_FOUND_DOCUMENT, test } from "@joinery/configs/playwright/utils/test";

test("serves the home page with its heading", async ({ page }) => {
    const response = await page.goto("/");

    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).not.toBeEmpty();
});

test.describe("an unknown path", () => {
    test.use({ allowedConsole: [NOT_FOUND_DOCUMENT] });

    test("answers an unknown path with a real 404, not a soft one", async ({ page }) => {
        const response = await page.goto("/no-existe/");

        expect(response?.status()).toBe(404);
    });

    test("shows the not-found page inside the shell, with a way home", async ({ page }) => {
        await page.goto("/no-existe/");

        await expect(page.getByRole("banner")).toBeVisible();
        await expect(page.getByRole("contentinfo")).toBeVisible();
        await expect(page.locator("[data-error='not-found'] a[href='/']")).toBeVisible();
    });
});
