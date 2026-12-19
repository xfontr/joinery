import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ require: vi.fn(), warn: vi.fn() }));

vi.mock("node:module", () => ({ createRequire: () => mocks.require }));
vi.mock("../../shared/adapters/io.ts", () => ({ out: { warn: mocks.warn } }));
vi.mock("../../shared/adapters/git.ts", () => ({
    at: (path: string) => path,
    repoRoot: () => "/",
}));

const { lastRun } = await import("./nx.ts");

beforeEach(() => {
    vi.clearAllMocks();
});

describe("lastRun", () => {
    it("records nothing, without a word, when Nx wrote no run.json", () => {
        mocks.require.mockReturnValue({ cacheDir: "/nowhere/at/all" });

        expect(lastRun()).toBeUndefined();
        expect(mocks.warn).not.toHaveBeenCalled();
    });

    // A deep import an Nx upgrade can move, which would otherwise empty the log in silence
    it("warns once when Nx no longer says where its cache is", () => {
        mocks.require.mockImplementation(() => {
            throw new Error("Cannot find module 'nx/src/utils/cache-directory'");
        });

        expect(lastRun()).toBeUndefined();
        expect(lastRun()).toBeUndefined();
        expect(mocks.warn).toHaveBeenCalledOnce();
    });
});
