import type { Page } from "@playwright/test";
import { axeViolations } from "@joinery/configs/playwright/utils/a11y";
import { expect, NOT_FOUND_DOCUMENT, test } from "@joinery/configs/playwright/utils/test";

const NAV = ["Terapias", "Sobre mí", "Publicaciones"];

const PAGES = ["/", "/terapias/", "/contacto/", "/aviso-legal/"];

// The open menu is modal and hides the page behind it, toggle included, from the accessibility tree
const menuToggle = (page: Page) => page.getByRole("button", { name: "Menú", includeHidden: true });

const openMenu = async (page: Page) => {
    const toggle = menuToggle(page);

    await expect(async () => {
        if ((await toggle.getAttribute("aria-expanded")) !== "true") await toggle.click();

        await expect(toggle).toHaveAttribute("aria-expanded", "true", { timeout: 500 });
    }).toPass();

    return page.getByRole("dialog", { name: "Menú" });
};

for (const path of PAGES) {
    test(`${path} sits in the header and footer, with the call to book in the footer`, async ({
        page,
    }) => {
        await page.goto(path);

        const footer = page.getByRole("contentinfo");

        await expect(page.getByRole("banner")).toBeVisible();
        await expect(footer.getByRole("link", { name: "Pide cita" })).toBeVisible();
        await expect(footer.getByRole("navigation", { name: "Pie" }).getByRole("link")).toHaveText([
            ...NAV,
            "Contacto",
        ]);
        await expect(footer).toContainText("Esta web no usa cookies.");
    });
}

test("the header carries the call to book", { tag: "@desktop" }, async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("banner").getByRole("link", { name: "Pide cita" })).toBeVisible();
});

test("a page switches to its French version and back", { tag: "@desktop" }, async ({ page }) => {
    await page.goto("/terapias/");

    await page.getByRole("banner").getByRole("link", { name: "Français" }).click();
    await expect(page).toHaveURL("/fr/therapies/");
    await expect(page.locator("html")).toHaveAttribute("lang", "fr-FR");

    await page.getByRole("banner").getByRole("link", { name: "Español" }).click();
    await expect(page).toHaveURL("/terapias/");
});

test("a French browser landing on the home page is sent to the French one", async ({ browser }) => {
    const context = await browser.newContext({ locale: "fr-FR" });
    const page = await context.newPage();

    await page.goto("/");

    await expect(page).toHaveURL("/fr/");
    await context.close();
});

test("a French browser can still read a Spanish page it was linked to", async ({ browser }) => {
    const context = await browser.newContext({ locale: "fr-FR" });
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

    await expect(menu.getByRole("link")).toHaveText([
        "Marina Roustan",
        "Inicio",
        ...NAV,
        "Pide cita",
        "+34 696 444 088",
        "fr Français",
    ]);
});

test("the menu closes from its own close button", { tag: "@mobile" }, async ({ page }) => {
    await page.goto("/");
    const menu = await openMenu(page);

    await menu.getByRole("button", { name: "Cerrar" }).click();

    await expect(menu).toBeHidden();
    await expect(page.getByRole("button", { name: "Menú" })).toBeFocused();
});

test("the menu keeps focus inside while it is open", { tag: "@mobile" }, async ({ page }) => {
    await page.goto("/");
    const menu = await openMenu(page);

    for (let step = 0; step < 10; step++) {
        await page.keyboard.press("Tab");
        await expect(menu.locator(":focus")).toHaveCount(1);
    }
});

test("the menu opens, moves and closes by keyboard alone", { tag: "@mobile" }, async ({ page }) => {
    await page.goto("/");

    const toggle = menuToggle(page);
    await expect(async () => {
        await toggle.focus();
        await page.keyboard.press("Enter");

        await expect(toggle).toHaveAttribute("aria-expanded", "true", { timeout: 500 });
    }).toPass();

    const menu = page.getByRole("dialog", { name: "Menú" });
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
    await expect(page.getByRole("textbox", { name: "Email" })).toBeVisible();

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

test(
    "a page change tells a screen reader which page it reached",
    { tag: "@desktop" },
    async ({ page }) => {
        await page.goto("/");

        await page
            .getByRole("banner")
            .getByRole("navigation", { name: "Principal" })
            .getByRole("link", { name: "Terapias" })
            .click();
        await expect(page).toHaveURL(/\/terapias\/?$/);

        await expect(page.getByRole("status")).toContainText("Terapias");
    },
);
