import { describe, expect, it } from "vitest";
import { formatLetterDate } from "./formatLetterDate";

describe("formatLetterDate", () => {
    it("prints day, month and year, so 2023-05-26 never reads as the 5th of a 26th month", () => {
        expect(formatLetterDate("2023-05-26")).toBe("26.05.2023");
    });

    it("leaves a date it can't parse as it came, rather than printing a broken one", () => {
        expect(formatLetterDate("mayo de 2023")).toBe("mayo de 2023");
    });
});
