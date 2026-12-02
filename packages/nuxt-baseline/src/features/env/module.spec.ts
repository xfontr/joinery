import type { Nuxt } from "@nuxt/schema";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import env, { type EnvOptions } from "./module";

const kit = vi.hoisted(() => ({ warn: vi.fn() }));

vi.mock("@nuxt/kit", () => ({
    useLogger: () => ({ warn: kit.warn }),
}));

const required: EnvOptions = {
    newsletter: ["NUXT_NEWSLETTER_API_KEY", "NUXT_NEWSLETTER_AUDIENCE_ID"],
    forms: ["NUXT_TURNSTILE_SECRET_KEY"],
};

const install = (options: Partial<Nuxt["options"]> = {}) =>
    env.setup(required, { options: { dev: false, ...options } } as unknown as Nuxt);

beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("NUXT_NEWSLETTER_API_KEY", "key");
    vi.stubEnv("NUXT_NEWSLETTER_AUDIENCE_ID", "");
    vi.stubEnv("NUXT_TURNSTILE_SECRET_KEY", "");
    vi.stubEnv("NUXT_SITE_ENV", "");
});

afterEach(() => {
    vi.unstubAllEnvs();
});

describe("the env feature", () => {
    it("fails a production build naming every unset var, across groups", () => {
        vi.stubEnv("NUXT_SITE_ENV", "production");

        expect(() => install()).toThrow(
            "Required env vars are unset: NUXT_NEWSLETTER_AUDIENCE_ID, NUXT_TURNSTILE_SECRET_KEY",
        );
    });

    it("lets a production build through once every var is set", () => {
        vi.stubEnv("NUXT_SITE_ENV", "production");
        vi.stubEnv("NUXT_NEWSLETTER_AUDIENCE_ID", "aud");
        vi.stubEnv("NUXT_TURNSTILE_SECRET_KEY", "secret");

        expect(() => install()).not.toThrow();
    });

    it.each(["preview", ""])(
        "never fails a %j build, since CI and previews build without the secrets",
        (siteEnv) => {
            vi.stubEnv("NUXT_SITE_ENV", siteEnv);

            expect(() => install()).not.toThrow();
            expect(kit.warn).not.toHaveBeenCalled();
        },
    );

    it("warns the dev server about the unset vars instead of refusing to start", () => {
        install({ dev: true });

        expect(kit.warn).toHaveBeenCalledWith(
            "Required env vars are unset: NUXT_NEWSLETTER_AUDIENCE_ID, NUXT_TURNSTILE_SECRET_KEY",
        );
    });

    it.each([{ _prepare: true }, { test: true }])(
        "stays silent under %o, which never serve a request",
        (options) => {
            vi.stubEnv("NUXT_SITE_ENV", "production");

            expect(() => install({ dev: true, ...options })).not.toThrow();
            expect(kit.warn).not.toHaveBeenCalled();
        },
    );
});
