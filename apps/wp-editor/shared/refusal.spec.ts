import { describe, expect, it } from "vitest";
import { Refusal, requireEnv } from "./refusal.ts";

describe("requireEnv", () => {
    it("hands a set value straight back", () => {
        expect(requireEnv("NUXT_EDITOR_STORE", "/tmp/store")).toBe("/tmp/store");
    });

    it.each([undefined, ""])(
        "refuses %j, naming the variable so the user knows what to set",
        (value) => {
            expect(() => requireEnv("NUXT_EDITOR_STORE", value)).toThrow(
                new Refusal("NUXT_EDITOR_STORE is not set; see apps/wp-editor/.env.example."),
            );
        },
    );
});
