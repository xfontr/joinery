import { expect, test } from "@joinery/configs/playwright/utils/test";

test(
    "a tap made before hydration is replayed once the app wakes, and only once",
    { tag: "@any-width" },
    async ({ page, baseURL }) => {
        let release = () => {};

        const held = new Promise<void>((resolve) => (release = resolve));

        await page.route("**/_nuxt/*.js", async (route) => {
            await held;
            await route.continue();
        });

        // The frame's goto, since the fixture's `page.goto` waits for a hydration the held JS blocks
        await page.mainFrame().goto(`${baseURL}/`, { waitUntil: "domcontentloaded" });
        await page.getByRole("button", { name: "Tap" }).click();
        release();

        const taps = page.getByRole("status");

        await expect(taps).toHaveText("1");

        await page.getByRole("button", { name: "Tap" }).click();

        await expect(taps).toHaveText("2");
    },
);
