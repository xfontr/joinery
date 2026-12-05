import { describe, expect, it } from "vitest";
import { toInstant } from "./toInstant";

describe("toInstant", () => {
    it("reads a winter date at Madrid's UTC+1", () => {
        expect(toInstant("2020-01-15T10:00:00").toISOString()).toBe("2020-01-15T09:00:00.000Z");
    });

    it("reads a summer date at Madrid's UTC+2", () => {
        expect(toInstant("2020-05-24T11:35:19").toISOString()).toBe("2020-05-24T09:35:19.000Z");
    });
});
