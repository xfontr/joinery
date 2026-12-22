import { expect, NOT_FOUND_DOCUMENT, test } from "@joinery/configs/playwright/utils/test";
import { t } from "./copy.ts";
import { PDF_URL } from "./fakes.ts";

test("renders an interview on its layout, linked to its volume and its neighbour", async ({
    page,
}) => {
    const response = await page.goto("/entrevista/antoni-daura-i-jorba/");

    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(/Antoni Daura i Jorba/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Antoni Daura i Jorba");
    await expect(
        page
            .getByRole("navigation", { name: t("libro.crumbs") })
            .getByRole("link", { name: "Crisi i Perspectiva" }),
    ).toHaveAttribute("href", "/crisi-i-perspectiva/");
    await expect(page.locator('a[rel="next"]')).toHaveAttribute(
        "href",
        "/entrevista/sr-felipe-merino-inaraja/",
    );
});

test("offers a PDF-only interview's PDF instead of an empty page", async ({ page }) => {
    await page.goto("/entrevista/sr-felipe-merino-inaraja/");

    await expect(page.getByRole("link", { name: /Leer el testimonio \(PDF\)/ })).toHaveAttribute(
        "href",
        PDF_URL,
    );
});

test("renders a prologue at its old permalink on the same layout", async ({ page }) => {
    const response = await page.goto("/prologo/antoni-canete-prologo/");

    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Antoni Cañete");
});

test("renders a volume at its page's slug with its copy and its protagonists", async ({ page }) => {
    const response = await page.goto("/crisi-i-perspectiva/");

    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Crisi i Perspectiva");
    await expect(page.getByText("Una obra no només útil")).toBeVisible();
    await expect(page.getByText("Llistat antic")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Antoni Daura i Jorba" })).toHaveAttribute(
        "href",
        "/entrevista/antoni-daura-i-jorba/",
    );
});

test("renders another title at /obra/ without WordPress's shortcodes", async ({ page }) => {
    const response = await page.goto("/obra/la-web-de-dios/");

    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("La web de Dios");
    await expect(page.getByText("maxbutton")).toHaveCount(0);
});

test("renders the legal notice on the standard layout, linked from the footer", async ({
    page,
}) => {
    const response = await page.goto("/aviso-legal/");

    expect(response?.status()).toBe(200);
    await expect(
        page.getByRole("contentinfo").getByRole("link", { name: "Aviso legal" }),
    ).toHaveAttribute("href", "/aviso-legal/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Aviso legal");
    await expect(page.getByRole("heading", { name: "Datos identificativos" })).toBeVisible();
});

test.describe("a page with no template", () => {
    test.use({ allowedConsole: [NOT_FOUND_DOCUMENT] });

    test("answers a WordPress page the shell doesn't show with a real 404", async ({ page }) => {
        const response = await page.goto("/elementor-pagina-30883/");

        expect(response?.status()).toBe(404);
    });
});
