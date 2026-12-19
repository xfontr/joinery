import { describe, expect, it } from "vitest";
import { parseLog } from "./parseLog.ts";

describe("parseLog", () => {
    it("reads cells by the header's names, so a reordered or added column still parses", () => {
        const text = "script,extra,at\nmap,x,2026-11-08\n";

        expect(parseLog(text)).toEqual([{ script: "map", extra: "x", at: "2026-11-08" }]);
    });

    it("skips a line whose cell count doesn't match the header", () => {
        expect(parseLog("at,script\n2026-11-08\n2026-11-08,map\n")).toHaveLength(1);
    });

    it("leaves no carriage return in the last cell of a CRLF file", () => {
        expect(parseLog("at,script\r\n2026-11-08,map\r\n")).toEqual([
            { at: "2026-11-08", script: "map" },
        ]);
    });

    it("keeps a quoted cell that holds a comma instead of dropping its row", () => {
        expect(parseLog('at,area\n2026-11-08,"app, package"\n')[0]?.area).toBe("app, package");
    });

    it("reads an empty file as no rows", () => {
        expect(parseLog("")).toEqual([]);
    });
});
