import { describe, expect, it } from "vitest";
import { initials } from "./initials";

describe("initials", () => {
    it.each([
        ["María José Fernández", "MJ"],
        ["Ana de la Torre", "AT"],
        ["Álvaro Núñez", "ÁN"],
        ["Luis", "L"],
    ])('skips lower-case particles in %s, so a surname is never a "d"', (name, expected) => {
        expect(initials(name)).toBe(expected);
    });

    it("capitalises a name typed all in lower case rather than leaving the avatar blank", () => {
        expect(initials("juan pérez")).toBe("JP");
    });
});
