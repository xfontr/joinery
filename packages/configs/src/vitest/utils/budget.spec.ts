import { describe, expect, it } from "vitest";
import { checkBudget } from "./budget.ts";

describe("checkBudget", () => {
    it.each([
        { totalGb: 8, cores: 8, tasks: 1, workers: 3 },
        { totalGb: 16, cores: 10, tasks: 2, workers: 3 },
        { totalGb: 32, cores: 10, tasks: 3, workers: 3 },
        { totalGb: 64, cores: 16, tasks: 3, workers: 5 },
    ])(
        "fits $totalGb GB and $cores cores, so a small machine isn't swamped or a big one idle",
        ({ totalGb, cores, ...budget }) => {
            expect(checkBudget({ totalGb, cores })).toEqual(budget);
        },
    );

    it("lets the developer's number win over what the machine could take", () => {
        expect(checkBudget({ totalGb: 64, cores: 16, chosenGb: "2" })).toEqual({
            tasks: 1,
            workers: 2,
        });
    });

    it("reads a blank number as automatic, since env:sync creates the variable empty", () => {
        const machine = { totalGb: 16, cores: 10 };

        expect(checkBudget({ ...machine, chosenGb: "" })).toEqual(checkBudget(machine));
    });

    it("always leaves one worker, however little memory or however few cores", () => {
        expect(checkBudget({ totalGb: 16, cores: 10, chosenGb: "0.1" })).toEqual({
            tasks: 1,
            workers: 1,
        });
        expect(checkBudget({ totalGb: 16, cores: 1 })).toEqual({ tasks: 1, workers: 1 });
    });

    it.each(["lots", "0", "-4"])("names the variable when it holds %s", (chosenGb) => {
        expect(() => checkBudget({ totalGb: 16, cores: 10, chosenGb })).toThrow(
            "JOINERY_CHECKS_GB",
        );
    });
});
