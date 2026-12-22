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

// Offsets ignore the lift's transform, so a lifted card still reads where it was laid out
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

// Listeners attach on hydration, so a gesture before it moves nothing
const hydrated = (page: Page) =>
    expect.poll(() => page.locator("#__nuxt").evaluate((root) => "__vue_app__" in root)).toBe(true);

test("flips the landing photo as the pointer moves", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    const shown = () => page.locator("img[fetchpriority=high]").getAttribute("src");
    const first = await shown();

    await page.mouse.move(400, 400);
    await page.mouse.move(800, 400, { steps: 8 });

    await expect.poll(shown).not.toBe(first);
});

const frames = (page: Page) => page.locator("[data-gallery] figure");

test.describe("a project's filmstrip", () => {
    test.use({ viewport: { width: 1280, height: 800 } });

    const slid = (page: Page) =>
        page.locator("[data-gallery]").evaluate((gallery) => gallery.scrollLeft);

    test("slides sideways on a vertical wheel", async ({ page }) => {
        await page.goto(GALLERY);
        await hydrated(page);
        expect(await slid(page)).toBe(0);

        await page.mouse.move(640, 400);
        await page.mouse.wheel(0, 400);

        await expect.poll(() => slid(page)).toBeGreaterThan(0);
    });

    test("slides sideways on a sideways swipe", async ({ page }) => {
        await page.goto(GALLERY);
        await hydrated(page);

        await page.mouse.move(640, 400);
        await page.mouse.wheel(400, 0);

        await expect.poll(() => slid(page)).toBeGreaterThan(0);
    });
});

test.describe("a project on a phone", () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test("stacks its photos screen-wide, one under the other", async ({ page }) => {
        await page.goto(GALLERY);
        await hydrated(page);

        const [first, second] = await frames(page).evaluateAll((figures) =>
            figures.slice(0, 2).map((figure) => {
                const { width, top, bottom } = figure.getBoundingClientRect();

                return { width, top, bottom };
            }),
        );

        expect(first!.width).toBe(390);
        expect(second!.top).toBeGreaterThanOrEqual(first!.bottom);
    });
});

test("shows a menu item's carousel beside it while it is hovered", async ({ page }) => {
    await page.goto("/work");
    await page.getByRole("button", { name: t("menu.menu") }).click();

    const item = page
        .getByRole("dialog", { name: t("menu.menu") })
        .locator("li")
        .filter({ has: page.getByRole("link", { name: t("menu.work") }) });

    await item.hover();

    await expect(item.locator("img")).toBeVisible();
});

test("tells a screen reader which page a page change reached", async ({ page }) => {
    await page.goto("/work");
    await hydrated(page);

    await page.getByRole("link", { name: t("menu.contact"), exact: true }).click();
    await page.waitForURL((url) => url.pathname === "/contact");

    await expect(page.getByRole("status")).toContainText(t("menu.contact"));
});
