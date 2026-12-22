import { describe, expect, it, vi } from "vitest";

vi.mock("#app", () => ({
    defineNuxtPlugin: (plugin: unknown) => plugin,
    createError: (input: object) => input,
}));

const plugin = (await import("./failOnMissingMessages.server")).default as unknown as (
    nuxtApp: unknown,
) => void;

const render = (messages: Record<string, string>, error?: object) => {
    let rendered = () => {};

    const nuxtApp = {
        hooks: { hook: (_name: string, callback: () => void) => (rendered = callback) },
        payload: { error },
        $i18n: { locale: { value: "es-ES" }, getLocaleMessage: () => messages },
    };

    plugin(nuxtApp);
    rendered();

    return nuxtApp.payload.error;
};

describe("failOnMissingMessages", () => {
    // @nuxtjs/i18n swallows the loader's rejection, so an empty locale is the only trace it leaves
    it("fails a render whose locale has no messages with a 502", () => {
        expect(render({})).toMatchObject({ statusCode: 502 });
    });

    it("leaves a render with messages alone", () => {
        expect(render({ "meta.title": "Hola" })).toBeUndefined();
    });

    it("keeps an error the page already raised", () => {
        expect(render({}, { statusCode: 404 })).toEqual({ statusCode: 404 });
    });
});
