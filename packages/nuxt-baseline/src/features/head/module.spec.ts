import type { Nuxt } from "@nuxt/schema";
import { describe, expect, it, vi } from "vitest";

const kit = vi.hoisted(() => ({ addPlugin: vi.fn() }));

vi.mock("@nuxt/kit", () => ({
    addPlugin: kit.addPlugin,
    createResolver: () => ({ resolve: (path: string) => path }),
}));

const { default: head } = await import("./module");

describe("the head feature", () => {
    // Prepended, it ran before @nuxtjs/i18n's plugin and read a `$i18n` that wasn't there yet
    it("runs its plugin after the modules' plugins, once `$i18n` exists", () => {
        head.setup({}, { options: { appConfig: {} } } as unknown as Nuxt);

        expect(kit.addPlugin).toHaveBeenCalledWith(expect.any(String), { append: true });
    });

    it("hands the card image to the plugin through the app config", () => {
        const nuxt = { options: { appConfig: {} } } as unknown as Nuxt;

        head.setup({ ogImage: "/og.png" }, nuxt);

        expect(nuxt.options.appConfig).toEqual({ joinery: { head: { ogImage: "/og.png" } } });
    });
});
