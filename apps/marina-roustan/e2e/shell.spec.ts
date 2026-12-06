import type { Page } from "@playwright/test";
import { axeViolations } from "@joinery/configs/playwright/utils/a11y";
import { expect, NOT_FOUND_DOCUMENT, test } from "@joinery/configs/playwright/utils/test";

const NAV = ["Terapias", "Sobre mí", "Publicaciones"];

const PAGES = ["/", "/terapias/", "/contacto/", "/aviso-legal/"];

const openMenu = async (page: Page) => {
    const toggle = page.getByRole("button", { name: "Menú" });

    await expect(async () => {
        if ((await toggle.getAttribute("aria-expanded")) !== "true") await toggle.click();

        await expect(toggle).toHaveAttribute("aria-expanded", "true", { timeout: 500 });
    }).toPass();

    return page.locator(`#${await toggle.getAttribute("aria-controls")}`);
};

for (const path of PAGES) {
    test(`${path} sits in the header and footer, with the call to book in both`, async ({
        page,
    }) => {
        await page.goto(path);

        const header = page.getByRole("banner");
        const footer = page.getByRole("contentinfo");

        await expect(header.getByRole("link", { name: "Pide cita" })).toBeVisible();
        await expect(footer.getByRole("link", { name: "Pide cita" })).toBeVisible();
        await expect(footer.getByRole("navigation", { name: "Pie" }).getByRole("link")).toHaveText([
            ...NAV,
            "Contacto",
        ]);
        await expect(footer).toContainText("Esta web no usa cookies.");
    });
}

test("a page switches to its English version and back", { tag: "@desktop" }, async ({ page }) => {
    await page.goto("/terapias/");

    await page.getByRole("banner").getByRole("link", { name: "English" }).click();
    await expect(page).toHaveURL("/en/therapies/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    await page.getByRole("banner").getByRole("link", { name: "Español" }).click();
    await expect(page).toHaveURL("/terapias/");
});

test("an English browser landing on the home page is sent to the English one", async ({
    browser,
}) => {
    const context = await browser.newContext({ locale: "en-GB" });
    const page = await context.newPage();

    await page.goto("/");

    await expect(page).toHaveURL("/en/");
    await context.close();
});

test("an English browser can still read a Spanish page it was linked to", async ({ browser }) => {
    const context = await browser.newContext({ locale: "en-GB" });
    const page = await context.newPage();

    await page.goto("/terapias/");

    await expect(page.locator("html")).toHaveAttribute("lang", "es-ES");
    await context.close();
});

test("the header lists every section inline", { tag: "@desktop" }, async ({ page }) => {
    await page.goto("/");

    await expect(
        page.getByRole("banner").getByRole("navigation", { name: "Principal" }).getByRole("link"),
    ).toHaveText(NAV);
});

test("the menu lists every section and the phone", { tag: "@mobile" }, async ({ page }) => {
    await page.goto("/");
    const menu = await openMenu(page);

    await expect(menu.getByRole("link")).toHaveText([...NAV, "+34 696 444 088", "en"]);
});

test("the menu opens, moves and closes by keyboard alone", { tag: "@mobile" }, async ({ page }) => {
    await page.goto("/");

    const toggle = page.getByRole("button", { name: "Menú" });
    await expect(async () => {
        await toggle.focus();
        await page.keyboard.press("Enter");

        await expect(toggle).toHaveAttribute("aria-expanded", "true", { timeout: 500 });
    }).toPass();

    const menu = page.locator(`#${await toggle.getAttribute("aria-controls")}`);
    await expect(menu).toBeVisible();

    await page.keyboard.press("Tab");
    await expect(menu.locator(":focus")).toHaveCount(1);

    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(toggle).toBeFocused();
});

test("the open menu has no WCAG AA violations", { tag: "@mobile" }, async ({ page }) => {
    await page.goto("/");
    await openMenu(page);

    expect(await axeViolations(page)).toEqual([]);
});

test("the contact page heads with Escríbeme and holds the form", async ({ page }) => {
    const response = await page.goto("/contacto/");

    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Escríbeme");
    await expect(page.locator("#contacto form")).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Teléfono o email" })).toBeVisible();

    expect(await axeViolations(page)).toEqual([]);
});

test.describe("the not-found page", () => {
    test.use({ allowedConsole: [NOT_FOUND_DOCUMENT] });

    test("an unknown path answers 404 with the not-found page inside the shell", async ({
        page,
    }) => {
        const response = await page.goto("/no-existe/");

        expect(response?.status()).toBe(404);
        await expect(page.getByRole("banner")).toBeVisible();
        await expect(page.getByRole("contentinfo")).toBeVisible();
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(
            "Esta página no existe o ha cambiado de dirección",
        );
        await expect(page.getByRole("link", { name: "Ir a la portada" })).toHaveAttribute(
            "href",
            "/",
        );
        await expect(page).toHaveTitle("Error 404");
    });

    test("the not-found page has no WCAG AA violations", async ({ page }) => {
        await page.goto("/no-existe/");

        expect(await axeViolations(page)).toEqual([]);
    });
});
