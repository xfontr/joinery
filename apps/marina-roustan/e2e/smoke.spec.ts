import { axeViolations } from "@joinery/configs/playwright/utils/a11y";
import { expect, NOT_FOUND_DOCUMENT, test } from "@joinery/configs/playwright/utils/test";

test("serves the home page with every section from content and no WCAG 2.1 AA violation", async ({
    page,
}) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1 })).not.toBeEmpty();
    await expect(page.locator("#ayuda li")).toHaveCount(6);
    await expect(page.locator("#servicios article")).toHaveCount(3);
    await expect(page.getByRole("img", { name: /cuando habla el cuerpo/ })).toBeVisible();
    await expect(page.locator("#opiniones figure")).toHaveCount(3);
    await expect(page.locator("main li a").filter({ hasText: /^\s*20\d\d/ })).toHaveCount(4);
    await expect(page.locator("#contacto form")).toBeVisible();

    expect(await axeViolations(page)).toEqual([]);
});

test("keeps Marina's portrait below the fold on the home page", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("img", { name: /Retrato/ })).not.toBeInViewport();
});

for (const path of ["/metodo-gafa/", "/aviso-legal/", "/privacidad/"]) {
    test(`serves the migrated ${path} from content/ at its WordPress path`, async ({ page }) => {
        const response = await page.goto(path);

        expect(response?.status()).toBe(200);
        await expect(page.getByRole("heading", { level: 1 })).not.toBeEmpty();
        await expect(page.locator("main p").first()).not.toBeEmpty();
    });
}

for (const path of ["/fr/mentions-legales/", "/fr/confidentialite/"]) {
    test(`serves ${path} in French`, async ({ page }) => {
        const response = await page.goto(path);

        expect(response?.status()).toBe(200);
        await expect(page.locator("html")).toHaveAttribute("lang", "fr-FR");
        await expect(page.getByRole("heading", { level: 1 })).not.toBeEmpty();
    });
}

test("serves Terapias with every concern, the cancer band and the contact form", async ({
    page,
}) => {
    await page.goto("/terapias/");

    await expect(page.locator("#ayuda li")).toHaveCount(6);
    await expect(page.locator("#tema-cancer")).toBeVisible();
    await expect(page.getByRole("img", { name: /cuando habla el cuerpo/ })).toBeVisible();
    await expect(page.locator("#contacto form")).toBeVisible();

    expect(await axeViolations(page)).toEqual([]);
});

test("serves Sobre mí with its CV sections and the CV as a PDF from the site", async ({ page }) => {
    await page.goto("/sobre-mi/");

    await expect(page.getByRole("heading", { level: 1 })).not.toBeEmpty();
    await expect(page.getByRole("heading", { level: 2 })).toHaveCount(4);

    const cv = page.locator("a[href$='.pdf']");
    const pdf = await page.request.get((await cv.getAttribute("href")) ?? "");
    expect([pdf.status(), pdf.headers()["content-type"]]).toEqual([200, "application/pdf"]);

    expect(await axeViolations(page)).toEqual([]);
});

test("pages through every post, nine to a page, from Publicaciones", async ({ page }) => {
    await page.goto("/publicaciones/");
    await expect(page.locator("main li:has(time)")).toHaveCount(9);
    expect(await axeViolations(page)).toEqual([]);

    await page.locator("a[href='/publicaciones/pagina/2/']").first().click();
    await expect(page).toHaveURL("/publicaciones/pagina/2/");
    await expect(page.locator("main li:has(time)")).toHaveCount(2);
});

test("opens a post from the list and offers three others under it", async ({ page }) => {
    await page.goto("/publicaciones/");
    const first = page.locator("main li:has(time) a").first();
    const href = await first.getAttribute("href");
    await first.click();

    await expect(page).toHaveURL(href ?? "");
    await expect(page.locator("main section li:has(time)")).toHaveCount(3);
    await expect(page.locator(`main section a[href='${href}']`)).toHaveCount(0);

    expect(await axeViolations(page)).toEqual([]);
});

test.describe("an unknown path", () => {
    test.use({ allowedConsole: [NOT_FOUND_DOCUMENT] });

    test("answers an unknown path with a real 404", async ({ page }) => {
        const response = await page.goto("/no-existe/");

        expect(response?.status()).toBe(404);
    });

    for (const path of ["/publicaciones/pagina/1/", "/publicaciones/pagina/3/"]) {
        test(`answers ${path}, a listing page with no posts of its own, with a 404`, async ({
            page,
        }) => {
            const response = await page.goto(path);

            expect(response?.status()).toBe(404);
        });
    }
});
