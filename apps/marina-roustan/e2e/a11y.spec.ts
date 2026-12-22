import type { Page } from "@playwright/test";
import { axeViolations } from "@joinery/configs/playwright/utils/a11y";
import { expect, NOT_FOUND_DOCUMENT, test } from "@joinery/configs/playwright/utils/test";

const PAGES = [
    "/",
    "/terapias/",
    "/sobre-mi/",
    "/publicaciones/",
    "/publicaciones/pagina/2/",
    "/metodo-gafa/",
    "/aviso-legal/",
    "/privacidad/",
    "/contacto/",
    "/fr/",
    "/fr/therapies/",
    "/fr/a-propos/",
    "/fr/publications/",
    "/fr/contact/",
];

const TOUCH_TARGET = 44;

const TURNSTILE_SCRIPT = `window.turnstile = {
    render: (_, options) => { setTimeout(() => options.callback("e2e")); return "e2e"; },
    reset: () => {},
    remove: () => {},
};`;

const TARGETS =
    "a[href], button, input:not([type=hidden]), textarea, select, summary, [role=button]";

const undersizedTargets = (page: Page) =>
    page.locator(TARGETS).evaluateAll((elements, min) => {
        return elements
            .filter((element) => {
                const style = element.ownerDocument.defaultView?.getComputedStyle(element);
                const { labels } = element as { labels?: Iterable<typeof element> | null };

                const rects = [element, ...(labels ?? [])].map((target) =>
                    target.getBoundingClientRect(),
                );

                return (
                    rects[0].width > 0 &&
                    rects[0].height > 0 &&
                    style?.visibility !== "hidden" &&
                    style?.display !== "inline" &&
                    !element.closest("[aria-hidden=true], .sr-only") &&
                    !rects.some(({ width, height }) => width >= min && height >= min)
                );
            })
            .map((element) => {
                const { width, height } = element.getBoundingClientRect();

                return `${element.outerHTML.slice(0, 120)} ${Math.round(width)}x${Math.round(height)}`;
            });
    }, TOUCH_TARGET);

for (const path of PAGES) {
    test(`${path} has no WCAG 2.1 AA violation`, async ({ page }) => {
        await page.goto(path);

        expect(await axeViolations(page)).toEqual([]);
    });

    test(`${path} keeps every button, field and standalone link at 44 px`, async ({ page }) => {
        await page.goto(path);

        expect(await undersizedTargets(page)).toEqual([]);
    });
}

test.describe("the not-found page", () => {
    test.use({ allowedConsole: [NOT_FOUND_DOCUMENT] });

    test("has no WCAG 2.1 AA violation", async ({ page }) => {
        await page.goto("/no-existe/");

        expect(await axeViolations(page)).toEqual([]);
    });

    test("keeps every button, field and standalone link at 44 px", async ({ page }) => {
        await page.goto("/no-existe/");

        expect(await undersizedTargets(page)).toEqual([]);
    });
});

test("the skip link is the first stop and moves focus into the main landmark", async ({ page }) => {
    await page.goto("/");

    await page.keyboard.press("Tab");

    const skip = page.getByRole("link", { name: "Saltar al contenido" });

    await expect(skip).toBeFocused();
    expect(
        await skip.evaluate((link) => {
            const { x, y, width, height } = link.getBoundingClientRect();

            return link.ownerDocument.elementFromPoint(x + width / 2, y + height / 2) === link;
        }),
    ).toBe(true);

    await skip.press("Enter");

    await expect(page.getByRole("main")).toBeFocused();
});

test("the contact form is refused, filled and reached by keyboard alone", async ({ page }) => {
    await page.route("**/turnstile/v0/api.js", (route) =>
        route.fulfill({ contentType: "text/javascript", body: TURNSTILE_SCRIPT }),
    );
    await page.goto("/contacto/");

    const form = page.locator("#contacto form");
    const name = form.getByRole("textbox", { name: /Tu nombre/ });
    const submit = form.getByRole("button", { name: "Enviar mensaje" });

    await expect(async () => {
        await submit.focus();
        await page.keyboard.press("Enter");

        await expect(name).toBeFocused({ timeout: 500 });
    }).toPass();
    await expect(form.getByText("Falta este dato.").first()).toBeVisible();
    expect(await axeViolations(page)).toEqual([]);

    await page.keyboard.type("Lucía Pérez");
    await page.keyboard.press("Tab");
    await expect(form.getByRole("textbox", { name: "Email" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(form.getByRole("textbox", { name: "Teléfono" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(form.getByRole("textbox", { name: /Si quieres/ })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(form.getByRole("checkbox")).toBeFocused();
    await page.keyboard.press("Space");
    await expect(form.getByRole("checkbox")).toBeChecked();
    await page.keyboard.press("Tab");
    await expect(submit).toBeFocused();
});
