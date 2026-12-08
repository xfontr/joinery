import { axeViolations } from "@joinery/configs/playwright/utils/a11y";
import { expect, NOT_FOUND_DOCUMENT, test } from "@joinery/configs/playwright/utils/test";
import { t } from "./copy.ts";
import type { Locator, Page } from "@playwright/test";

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

const scrolled = (page: Page) =>
    page
        .locator("html")
        .evaluate((root) => Math.round(root.ownerDocument.defaultView?.scrollY ?? 0));

// Scroll-driven motion attaches on mount, so a gesture before hydration moves nothing
const hydrated = (page: Page) =>
    expect.poll(() => page.locator("#__nuxt").evaluate((root) => "__vue_app__" in root)).toBe(true);

test("flips the landing photo as the pointer travels, and holds it while the pointer barely moves", async ({
    page,
}) => {
    await page.goto("/");
    await hydrated(page);
    const shown = () => page.locator("img[fetchpriority=high]").getAttribute("src");
    // The jump from (0, 0) is enough travel to flip, and CI's Chromium counts it while macOS's doesn't
    await page.mouse.move(400, 400);
    const first = await shown();

    await page.mouse.move(420, 400, { steps: 4 });
    expect(await shown()).toBe(first);

    await page.mouse.move(800, 400, { steps: 8 });
    await expect.poll(shown).not.toBe(first);
});

test("raises the landing's title where the visit starts, never again on the way back", async ({
    page,
}) => {
    const title = page.getByRole("heading", { level: 1, name: t("meta.title") });
    const animation = () =>
        title.evaluate(
            (h1) => h1.ownerDocument.defaultView?.getComputedStyle(h1).animationName ?? "",
        );

    await page.goto("/");
    await hydrated(page);
    expect(await animation()).toBe("rise");

    await page.goto("/work");
    await hydrated(page);
    await page.getByRole("button", { name: t("menu.menu") }).click();
    await page
        .getByRole("dialog", { name: t("menu.menu") })
        .getByRole("link", { name: t("meta.title") })
        .click();
    await page.waitForURL((url) => url.pathname === "/");

    await expect.poll(animation).toBe("none");
});

test.describe("a project's filmstrip", () => {
    test.use({ viewport: { width: 1280, height: 800 } });

    const firstFrame = (page: Page) =>
        page
            .locator("[data-frame]")
            .first()
            .evaluate((frame) => frame.getBoundingClientRect().left);

    test("slides sideways as the page scrolls down", async ({ page }) => {
        await page.goto(GALLERY);
        await hydrated(page);
        expect(await firstFrame(page)).toBe(0);

        await page.mouse.move(640, 400);
        await page.mouse.wheel(0, 400);

        await expect.poll(() => firstFrame(page)).toBeLessThan(0);
    });

    test("slides sideways on a sideways swipe", async ({ page }) => {
        await page.goto(GALLERY);
        await hydrated(page);

        await page.mouse.move(640, 400);
        await page.mouse.wheel(400, 0);

        await expect.poll(() => firstFrame(page)).toBeLessThan(0);
    });

    test("steps to the next photo on the arrow keys", async ({ page }) => {
        await page.goto(GALLERY);
        await hydrated(page);

        await page.keyboard.press("ArrowRight");

        await expect.poll(() => firstFrame(page)).toBeLessThan(0);
    });

    test("comes back from a project to where its cover was left", async ({ page }) => {
        await page.goto("/editorial");
        await hydrated(page);
        const cover = page.locator("a[data-scatter-box]").nth(3);
        // A click re-scrolls a card still drifting, after `left` is read; focus scrolls it first
        await cover.focus();
        const left = await scrolled(page);

        await page.keyboard.press("Enter");
        await page.waitForURL(/\/editorial\/.+/);
        await page.getByRole("link", { name: t("menu.editorial"), exact: true }).click();
        await page.waitForURL("**/editorial");

        expect(left).toBeGreaterThan(0);
        await expect.poll(() => scrolled(page)).toBe(left);
    });
});

test.describe("a project on a phone", () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test("stacks its photos screen-wide, one under the other", async ({ page }) => {
        await page.goto(GALLERY);
        await hydrated(page);

        const [first, second] = await page.locator("[data-frame]").evaluateAll((frames) =>
            frames.slice(0, 2).map((frame) => {
                const { width, top, bottom } = frame.getBoundingClientRect();

                return { width, top, bottom };
            }),
        );

        expect(first!.width).toBe(390);
        expect(second!.top).toBeGreaterThanOrEqual(first!.bottom);
    });
});

test("rests the menu's card where the old site put each item's carousel", async ({ page }) => {
    await page.goto("/work");
    await page.getByRole("button", { name: t("menu.menu") }).click();
    const menu = page.getByRole("dialog", { name: t("menu.menu") });
    const item = menu
        .locator("li")
        .filter({ has: page.getByRole("link", { name: t("menu.work") }) });

    await item.hover();

    const corner = (locator: Locator) =>
        locator.evaluate((element) => {
            const { right, bottom } = element.getBoundingClientRect();

            return [Math.round(right), Math.round(bottom)];
        });
    const anchor = await corner(item.locator("[data-anchor]"));

    await expect.poll(() => corner(menu.locator("img"))).toEqual(anchor);
});

test("tells a screen reader which page a page change reached", async ({ page }) => {
    await page.goto("/work");
    await hydrated(page);

    await page.getByRole("link", { name: t("menu.contact"), exact: true }).click();
    await page.waitForURL((url) => url.pathname === "/contact");

    await expect(page.getByRole("status")).toContainText(t("menu.contact"));
});
