import { expect, test } from "@joinery/configs/playwright/utils/test";
import { t } from "./copy.ts";

test("the skip link is the first stop and moves focus into the main landmark", async ({ page }) => {
    await page.goto("/portal/");

    await page.keyboard.press("Tab");

    const skip = page.getByRole("link", { name: t("app.skipLink") });

    await expect(skip).toBeFocused();
    // toBeVisible passes for a link the header paints over, so check it is the topmost element too
    expect(
        await skip.evaluate((link) => {
            const { x, y, width, height } = link.getBoundingClientRect();

            return link.ownerDocument.elementFromPoint(x + width / 2, y + height / 2) === link;
        }),
    ).toBe(true);

    await skip.press("Enter");

    await expect(page.getByRole("main")).toBeFocused();
});

test("the page states its language, so a screen reader reads it in English", async ({ page }) => {
    await page.goto("/portal/");

    await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test(
    "a page change tells a screen reader which page it reached",
    { tag: "@desktop" },
    async ({ page }) => {
        await page.goto("/portal/");

        await page
            .getByRole("navigation", { name: t("app.dev.navLabel") })
            .getByRole("link", { name: t("app.apps.health") })
            .click();
        await expect(page).toHaveURL(/\/coverage\/?$/);

        await expect(page.getByRole("status")).toContainText(t("coverage.title"));
    },
);
