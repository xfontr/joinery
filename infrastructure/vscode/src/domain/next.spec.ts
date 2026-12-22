import { describe, expect, it } from "vitest";
import { parseReport } from "./next.ts";

describe("parseReport", () => {
    it("returns a problem instead of throwing when the command printed something else", () => {
        expect(parseReport("Name one project: a, b.")).toEqual({
            problem: "workflow:next printed no JSON",
        });
        expect(parseReport('{"project":"a"}')).toEqual({
            problem: "workflow:next printed an unexpected shape",
        });
    });

    it("returns a well-formed report as it was printed", () => {
        const report = {
            project: "a",
            milestone: "m",
            fileable: [],
            queues: [{ status: "ready", tickets: [] }],
        };

        expect(parseReport(JSON.stringify(report))).toEqual(report);
    });
});
