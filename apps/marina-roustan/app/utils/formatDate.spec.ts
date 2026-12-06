import { describe, expect, it } from "vitest";
import { formatDate } from "./formatDate";

describe("formatDate", () => {
    it("keeps the day a post was published, whatever the time it went out", () => {
        expect(formatDate("2020-05-24T23:40:35")).toBe("24 de mayo de 2020");
    });

    it("writes the date the way English readers expect on the English site", () => {
        expect(formatDate("2020-05-24T23:40:35", "en")).toBe("24 May 2020");
    });
});
