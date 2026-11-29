import { axeViolations } from "@joinery/configs/playwright/utils/a11y";
import { expect, test } from "@joinery/configs/playwright/utils/test";
import { t } from "./copy.ts";

for (const path of ["/contact", "/work", "/travel"]) {
    test(`serves ${path} with no WCAG 2.1 AA violation`, async ({ page }) => {
        await page.goto(path);

        expect(await axeViolations(page)).toEqual([]);
    });
}

test("opens the menu as a dialog with no WCAG 2.1 AA violation", async ({ page }) => {
    await page.goto("/work");
    await page.getByRole("button", { name: t("menu.menu") }).click();

    await expect(page.getByRole("dialog", { name: t("menu.menu") })).toBeVisible();
    expect(await axeViolations(page)).toEqual([]);
});
