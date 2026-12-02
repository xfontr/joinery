import { beforeEach, describe, expect, it, vi } from "vitest";

const app = vi.hoisted(() => ({
    useHead: vi.fn(),
    useSeoMeta: vi.fn(),
    config: {},
}));

vi.mock("#app", () => ({
    defineNuxtPlugin: (plugin: unknown) => plugin,
    useNuxtApp: () => ({ $i18n: { localeProperties: { value: { language: "es-ES" } } } }),
    useAppConfig: () => app.config,
    useHead: app.useHead,
    useSeoMeta: app.useSeoMeta,
}));

const plugin = (await import("./head")).default as unknown as () => void;

beforeEach(() => {
    vi.clearAllMocks();
    app.config = {};
});

describe("the head plugin", () => {
    it("tells the browser the page's language, from the active locale", () => {
        plugin();

        const [[head]] = app.useHead.mock.calls as [[{ htmlAttrs: { lang: () => string } }]];

        expect(head.htmlAttrs.lang()).toBe("es-ES");
    });

    it("gives every page the site's card image, at the size it was drawn", () => {
        app.config = { joinery: { head: { ogImage: "/og-image.png" } } };

        plugin();

        expect(app.useSeoMeta).toHaveBeenCalledWith(
            expect.objectContaining({ ogImage: "/og-image.png", ogImageWidth: 1200 }),
        );
    });

    it("sets no card image for a site that has none", () => {
        plugin();

        expect(app.useSeoMeta).not.toHaveBeenCalled();
    });
});
