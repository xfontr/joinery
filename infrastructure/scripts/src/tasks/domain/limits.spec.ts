import { describe, expect, it } from "vitest";
import { limited } from "./limits.ts";

const ARGS = ["affected", "-t", "lint"];

describe("limited", () => {
    it("caps a local run so it can't take the whole machine", () => {
        expect(limited(ARGS, {}, 2)).toEqual([...ARGS, "--parallel=2"]);
    });

    it("leaves CI on Nx's own count", () => {
        expect(limited(ARGS, { CI: "true" }, 2)).toEqual(ARGS);
    });

    it("never overrides a number the caller chose", () => {
        expect(limited([...ARGS, "--parallel=5"], {}, 2)).toEqual([...ARGS, "--parallel=5"]);
        expect(limited(ARGS, { NX_PARALLEL: "1" }, 2)).toEqual(ARGS);
    });
});
