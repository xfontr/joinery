import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ProjectNode } from "#layers/snapshot/shared/types/ProjectNode.ts";

const fs = vi.hoisted(() => ({
    access: vi.fn(),
    cp: vi.fn(),
    mkdir: vi.fn(),
    readFile: vi.fn(),
    rm: vi.fn(),
}));

vi.mock("node:fs/promises", () => fs);

import { collectCoverage } from "./coverage.ts";

const projects: ProjectNode[] = [
    { name: "alpha", root: "packages/alpha", tags: [], dependsOn: [], dependedOnBy: [] },
    { name: "beta", root: "packages/beta", tags: [], dependsOn: [], dependedOnBy: [] },
];

const summary = (lines: { total: number; covered: number; pct: number }) => ({
    total: {
        lines,
        statements: lines,
        functions: lines,
        branches: lines,
    },
    "src/index.ts": {},
    "src/other.ts": {},
});

const missing = () => Object.assign(new Error("missing"), { code: "ENOENT" });

/** Answers each root's summary file, and no coverage at all for a root that isn't listed. */
const serveSummaries = (summaries: Record<string, unknown>) =>
    fs.readFile.mockImplementation(async (path: string) => {
        const root = Object.keys(summaries).find((candidate) =>
            path.endsWith(`${candidate}/coverage/coverage-summary.json`),
        );
        if (!root) throw missing();

        return JSON.stringify(summaries[root]);
    });

beforeEach(() => {
    vi.clearAllMocks();
    fs.access.mockRejectedValue(new Error("missing"));
    serveSummaries({});
});

describe("collectCoverage", () => {
    it("marks a missing project uncollected without inventing metrics", async () => {
        serveSummaries({ "packages/alpha": summary({ total: 4, covered: 2, pct: 50 }) });

        const result = await collectCoverage(projects, "now");

        expect(result.projects[1]).toEqual({
            name: "beta",
            root: "packages/beta",
            collected: false,
            files: 0,
        });
    });

    it("derives coverage metrics when only the final coverage map exists", async () => {
        const final = {
            "/workspace/packages/alpha/src/index.ts": {
                statementMap: {
                    0: { start: { line: 1 }, end: { line: 1 } },
                    1: { start: { line: 2 }, end: { line: 2 } },
                    2: { start: { line: 3 }, end: { line: 3 } },
                },
                s: { 0: 1, 1: 0, 2: 2 },
                f: {},
                b: {},
            },
            "/workspace/packages/alpha/src/other.ts": {
                statementMap: {
                    0: { start: { line: 1 }, end: { line: 1 } },
                },
                s: { 0: 1 },
                f: {},
                b: {},
            },
        };
        fs.readFile.mockImplementation(async (path: string) => {
            if (path.endsWith("coverage-summary.json")) throw missing();

            return JSON.stringify(final);
        });

        const result = await collectCoverage([projects[0]!], "now");

        expect(result.projects[0]).toMatchObject({
            collected: true,
            files: 2,
            lines: { total: 4, covered: 3, pct: 75 },
            statements: { total: 4, covered: 3, pct: 75 },
        });
    });

    it("counts source entries without counting the total entry", async () => {
        serveSummaries({ "packages/alpha": summary({ total: 4, covered: 2, pct: 50 }) });

        const result = await collectCoverage([projects[0]!], "now");

        expect(result.projects[0]?.files).toBe(2);
    });

    it("weights workspace percentages by covered and total counts", async () => {
        serveSummaries({
            "packages/alpha": summary({ total: 10, covered: 9, pct: 90 }),
            "packages/beta": summary({ total: 90, covered: 45, pct: 50 }),
        });

        const result = await collectCoverage(projects, "now");

        expect(result.totals).toEqual({ lines: 54, statements: 54, functions: 54, branches: 54 });
    });

    it("leaves totals null when no project has a summary", async () => {
        const result = await collectCoverage(projects, "now");

        expect(result.totals).toBeNull();
    });

    it("reports no merged report when coverage index is missing", async () => {
        const result = await collectCoverage([], "now");

        expect(result.report).toBe(false);
        expect(fs.rm).not.toHaveBeenCalled();
    });

    it("replaces the embedded report when a merged index is available", async () => {
        fs.access.mockResolvedValue(undefined);

        const result = await collectCoverage([], "now");

        expect(result.report).toBe(true);
        expect(fs.rm).toHaveBeenCalledWith(expect.any(String), { recursive: true, force: true });
        expect(fs.mkdir).toHaveBeenCalledWith(expect.any(String), { recursive: true });
        expect(fs.cp).toHaveBeenCalledWith(expect.any(String), expect.any(String), {
            recursive: true,
        });
    });

    it("fails on a corrupt summary instead of passing it off as never collected", async () => {
        fs.readFile.mockResolvedValue("{ not json");

        await expect(collectCoverage(projects, "now")).rejects.toThrow(SyntaxError);
    });
});
