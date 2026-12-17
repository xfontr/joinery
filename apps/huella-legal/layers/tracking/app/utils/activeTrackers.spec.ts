import { describe, expect, it } from "vitest";
import { activeTrackers } from "./activeTrackers";

describe("activeTrackers", () => {
    it("leaves out a tracker whose ID is unset", () => {
        expect(activeTrackers({ googleAnalytics: { id: "" } })).toEqual([]);
        expect(activeTrackers({ googleAnalytics: { id: "G-TEST" } })).toEqual(["googleAnalytics"]);
    });
});
