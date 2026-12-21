import { describe, expect, it } from "vitest";
import { ticketOfBranch } from "./branch.ts";

describe("ticketOfBranch", () => {
    it.each([
        ["feature/vscode/752-read-only-panel", 752],
        ["master", null],
        ["feature/752-no-area", null],
    ])("reads %s as %s", (branch, expected) => {
        expect(ticketOfBranch(branch)).toBe(expected);
    });
});
