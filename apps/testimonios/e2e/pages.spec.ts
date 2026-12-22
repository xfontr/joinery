import { expect, test } from "@joinery/configs/playwright/utils/test";

test("links every protagonist in the A–Z index to their testimonio", async ({ page }) => {
    await page.goto("/nuestros-protagonistas/");

    await expect(page.getByRole("link", { name: "Antoni Daura i Jorba" })).toHaveAttribute(
        "href",
        "/entrevista/antoni-daura-i-jorba/",
    );
});

test("lists each prologue under its volume, linked to its page", async ({ page }) => {
    await page.goto("/prologos/");

    const volume = page.locator("section", {
        has: page.getByRole("heading", { name: "TH, 6è VOLUM. Crisi i Perspectiva" }),
    });

    await expect(volume.getByRole("link", { name: "Antoni Cañete" })).toHaveAttribute(
        "href",
        "/prologo/antoni-canete-prologo/",
    );
});

test("shows every letter on one page, anchored where its old page redirects", async ({ page }) => {
    await page.goto("/reconocimientos/#mariano-rajoy-brey");

    await expect(page.locator("#mariano-rajoy-brey")).toContainText(
        "Con mi felicitación más sincera.",
    );
});

test("gives the phone and email on the contact page as links", async ({ page }) => {
    await page.goto("/contacto/");

    await expect(page.getByRole("link", { name: "931 599 477" })).toHaveAttribute(
        "href",
        "tel:+34931599477",
    );
    await expect(
        page.getByRole("link", { name: "direccio@testimoniosparalahistoria.com" }),
    ).toHaveAttribute("href", "mailto:direccio@testimoniosparalahistoria.com");
});

test("offers the contact form on the contact page, where every order button leads", async ({
    page,
}) => {
    await page.goto("/contacto/");

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("form").getByRole("textbox").first()).toBeVisible();
});

test("links every built section from the header", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/");

    const nav = page.getByRole("navigation", { name: "Principal" }).first();

    for (const name of ["Protagonistas", "Libros", "Prólogos", "Reconocimientos", "Contacto"]) {
        await expect(nav.getByRole("link", { name })).toBeVisible();
    }
});

test("builds the home from WordPress: its faces, books and letters", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("link", { name: "Antoni Daura i Jorba" }).first()).toHaveAttribute(
        "href",
        "/entrevista/antoni-daura-i-jorba/",
    );
    await expect(page.getByRole("link", { name: "Crisi i Perspectiva" })).toHaveAttribute(
        "href",
        "/crisi-i-perspectiva/",
    );
    await expect(page.getByText("Con mi felicitación más sincera.")).toBeVisible();
});

test("leads from the books page to a book, and from the book to the people inside it", async ({
    page,
}) => {
    await page.goto("/libros/");

    await expect(page.getByRole("link", { name: /Crisi i Perspectiva/ })).toHaveAttribute(
        "href",
        "/crisi-i-perspectiva/",
    );

    await page.goto("/crisi-i-perspectiva/");

    await expect(
        page.locator("#dentro").getByRole("link", { name: /Antoni Daura i Jorba/ }),
    ).toHaveAttribute("href", "/entrevista/antoni-daura-i-jorba/");
});
