import { axeViolations } from "@joinery/configs/playwright/utils/a11y";
import { expect, NOT_FOUND_DOCUMENT, test } from "@joinery/configs/playwright/utils/test";

test("serves the home page with its heading and no WCAG 2.1 AA violation", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Marina Roustan");

    expect(await axeViolations(page)).toEqual([]);
});

for (const path of ["/metodo-gafa/", "/aviso-legal/", "/privacidad/"]) {
    test(`serves the migrated ${path} from content/ at its WordPress path`, async ({ page }) => {
        const response = await page.goto(path);

        expect(response?.status()).toBe(200);
        await expect(page.getByRole("heading", { level: 1 })).not.toBeEmpty();
        await expect(page.locator("main p").first()).not.toBeEmpty();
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

test.describe("an unknown path", () => {
    test.use({ allowedConsole: [NOT_FOUND_DOCUMENT] });

    test("answers an unknown path with a real 404", async ({ page }) => {
        const response = await page.goto("/no-existe/");

        expect(response?.status()).toBe(404);
    });
});
