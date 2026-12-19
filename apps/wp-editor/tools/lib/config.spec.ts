import { afterEach, describe, expect, it, vi } from "vitest";
import { Refusal } from "../../shared/refusal.ts";
import { credentials, storePath } from "./config.ts";

afterEach(() => {
    vi.unstubAllEnvs();
});

describe("tool config", () => {
    it("reads the store path and the WordPress credentials from the environment", () => {
        vi.stubEnv("NUXT_EDITOR_STORE", "/tmp/store");
        vi.stubEnv("NUXT_WORDPRESS_BASE_URL", "https://blog.test");
        vi.stubEnv("NUXT_WORDPRESS_USERNAME", "editora");
        vi.stubEnv("NUXT_WORDPRESS_APPLICATION_PASSWORD", "abcd efgh");

        expect(storePath()).toBe("/tmp/store");
        expect(credentials()).toEqual({
            baseURL: "https://blog.test",
            username: "editora",
            applicationPassword: "abcd efgh",
        });
    });

    it("refuses to run without the store path rather than writing somewhere unexpected", () => {
        vi.stubEnv("NUXT_EDITOR_STORE", "");

        expect(() => storePath()).toThrow(Refusal);
    });
});
