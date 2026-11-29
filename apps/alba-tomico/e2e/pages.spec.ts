import { axeViolations } from "@joinery/configs/playwright/utils/a11y";
import { expect, NOT_FOUND_DOCUMENT, test } from "@joinery/configs/playwright/utils/test";
import { t } from "./copy.ts";
import type { Page } from "@playwright/test";

for (const path of ["/contact", "/work", "/travel", "/editorial", "/still-life"]) {
    test(`serves ${path} with no WCAG 2.1 AA violation`, async ({ page }) => {
        await page.goto(path);

        expect(await axeViolations(page)).toEqual([]);
    });
}

// Offsets ignore the reveal's transform, so a lifted card still reads where it was laid out
const boxes = (page: Page) =>
    page
        .locator("[data-scatter-box]")
        .evaluateAll((cards) =>
            cards.map((card) =>
                card instanceof card.ownerDocument.defaultView!.HTMLElement
                    ? [card.offsetLeft, card.offsetTop, card.offsetWidth, card.offsetHeight]
                    : [],
            ),
        );

for (const path of ["/editorial", "/still-life"]) {
    // The old site ran the scatter in the browser, so every card jumped there a few seconds in
    test(`serves ${path} already scattered, so no card moves once it hydrates`, async ({
        browser,
        page,
    }) => {
        const bare = await browser.newContext({
            javaScriptEnabled: false,
            viewport: page.viewportSize(),
        });
        const html = await bare.newPage();
        await html.goto(path);
        const served = await boxes(html);
        await bare.close();

        await page.goto(path);
        await expect
            .poll(() => page.locator("#__nuxt").evaluate((root) => "__vue_app__" in root))
            .toBe(true);

        expect(served.length).toBeGreaterThan(0);
        expect(await boxes(page)).toEqual(served);
    });
}

test("lifts a scattered card as it scrolls into view", async ({ page }) => {
    await page.goto("/editorial");
    const last = page.locator("[data-order]").last();
    const lift = () =>
        last.evaluate(
            (card) => card.ownerDocument.defaultView?.getComputedStyle(card).translate ?? "",
        );

    expect(await lift()).toBe("none");

    await last.scrollIntoViewIfNeeded();

    await expect.poll(lift).toBe("0px -100px");
});

test("opens the menu as a dialog with no WCAG 2.1 AA violation", async ({ page }) => {
    await page.goto("/work");
    await page.getByRole("button", { name: t("menu.menu") }).click();

    await expect(page.getByRole("dialog", { name: t("menu.menu") })).toBeVisible();
    expect(await axeViolations(page)).toEqual([]);
});

const GALLERY = "/work/vogue-italia";

test.describe("a project that doesn't exist", () => {
    test.use({ allowedConsole: [NOT_FOUND_DOCUMENT] });

    test("answers with a 404", async ({ page }) => {
        const response = await page.goto("/work/no-such-project");

        expect(response?.status()).toBe(404);
    });
});

test("serves a project's gallery with no WCAG 2.1 AA violation", async ({ page }) => {
    await page.goto(GALLERY);

    expect(await axeViolations(page)).toEqual([]);
});

test.describe("a gallery wide enough to run sideways", () => {
    test.use({ viewport: { width: 1280, height: 800 } });

    const scrolled = (page: Page) =>
        page.locator("[data-gallery]").evaluate((gallery) => gallery.scrollLeft);

    test("moves sideways on a vertical wheel, since its scrollbar is hidden", async ({ page }) => {
        await page.goto(GALLERY);
        await page.locator("[data-gallery] img").first().hover();
        expect(await scrolled(page)).toBe(0);

        await page.mouse.wheel(0, 400);

        await expect.poll(() => scrolled(page)).toBeGreaterThan(0);
    });

    test("moves sideways on the arrow keys once it has focus", async ({ page }) => {
        await page.goto(GALLERY);
        await page.locator("[data-gallery]").focus();
        expect(await scrolled(page)).toBe(0);

        await page.keyboard.press("ArrowRight");

        await expect.poll(() => scrolled(page)).toBeGreaterThan(0);
    });
});
