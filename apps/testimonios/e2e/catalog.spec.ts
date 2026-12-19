import { expect, NOT_FOUND_DOCUMENT, test } from "@joinery/configs/playwright/utils/test";
import { PDF_URL } from "./fakes.ts";

test("reads an interview of a hidden WordPress type through the content module", async ({
    request,
}) => {
    const response = await request.get("/api/testimonios/entrevista/antoni-daura-i-jorba");

    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({
        name: "Antoni Daura i Jorba",
        writtenOn: "2014-01-08",
        volumes: [{ slug: "crisi-i-perspectiva" }],
        body: { format: "html" },
    });
});

test("answers a PDF-only interview with its PDF", async ({ request }) => {
    const response = await request.get("/api/testimonios/entrevista/sr-felipe-merino-inaraja");

    expect(await response.json()).toMatchObject({ body: { format: "pdf", url: PDF_URL } });
});

test("renders an interview at its old permalink", async ({ page }) => {
    const response = await page.goto("/entrevista/antoni-daura-i-jorba/");

    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Antoni Daura i Jorba");
    await expect(page.getByText("Llibres Parcir és una llibreria")).toBeVisible();
});

test.describe("an interview WordPress doesn't have", () => {
    test.use({ allowedConsole: [NOT_FOUND_DOCUMENT] });

    test("answers with a real 404", async ({ page }) => {
        const response = await page.goto("/entrevista/no-existe/");

        expect(response?.status()).toBe(404);
    });
});

test("lists the volumes of the custom taxonomy", async ({ request }) => {
    const response = await request.get("/api/volumenes");

    expect(await response.json()).toEqual([
        {
            slug: "crisi-i-perspectiva",
            name: "TH, 6è VOLUM. Crisi i Perspectiva",
            path: "/crisi-i-perspectiva/",
        },
    ]);
});
