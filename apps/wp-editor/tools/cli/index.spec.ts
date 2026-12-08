import { cpSync, existsSync, readFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { wordpressHandlers } from "../../mocks/wordpress.ts";
import type { WpPost } from "../../server/adapters/wordpress.ts";
import type { Changeset } from "../../shared/types/Changeset.ts";

const BASE_URL = "https://blog.test";
const MOCKS = resolve(import.meta.dirname, "../../mocks");
const POSTS = JSON.parse(readFileSync(join(MOCKS, "wordpress.json"), "utf8")) as WpPost[];
const OPEN = "0002-limpiar-encabezados";

const wordpress = setupServer();

let root: string;
let store: string;
const { argv } = process;

beforeAll(() => {
    wordpress.listen({ onUnhandledFrame: "error" });
});

afterAll(() => {
    wordpress.close();
});

beforeEach(async () => {
    root = await mkdtemp(join(tmpdir(), "wp-editor-cli-"));
    store = join(root, "store");
    cpSync(join(MOCKS, "store"), store, { recursive: true });
    cpSync(join(MOCKS, "wordpress.json"), join(root, "wordpress.json"));
    wordpress.resetHandlers(...wordpressHandlers(BASE_URL, join(root, "wordpress.json")));
    vi.stubEnv("NUXT_EDITOR_STORE", store);
    vi.stubEnv("NUXT_WORDPRESS_BASE_URL", BASE_URL);
    vi.stubEnv("NUXT_WORDPRESS_USERNAME", "editora");
    vi.stubEnv("NUXT_WORDPRESS_APPLICATION_PASSWORD", "abcd efgh");
});

afterEach(async () => {
    process.argv = argv;
    process.exitCode = undefined;
    vi.unstubAllEnvs();
    await rm(root, { recursive: true, force: true });
});

/** Runs `pnpm editor <args>` in this process, since the CLI does its work as it is imported. */
const editor = async (...args: string[]) => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    process.argv = [process.execPath, "index.ts", ...args];
    vi.resetModules();
    await import("./index.ts");

    return {
        out: log.mock.calls.map(([line]) => String(line)),
        err: error.mock.calls.map(([line]) => String(line)),
        code: process.exitCode,
    };
};

const changeset = (id: string) =>
    JSON.parse(readFileSync(join(store, "changesets", id, "changeset.json"), "utf8")) as Changeset;

describe("pnpm editor", () => {
    it("refuses an unknown command with the list of commands, failing the exit code", async () => {
        const { err, code } = await editor("publish");

        expect(err.join("\n")).toMatch(/new\|todo\|scanned\|validate\|status\|probe/);
        expect(code).toBe(1);
    });

    describe("new", () => {
        it("refuses to open a second changeset while one is open", async () => {
            const { err, code } = await editor("new", "Otra pasada");

            expect(err.join("\n")).toContain(OPEN);
            expect(code).toBe(1);
            expect(existsSync(join(store, "changesets", "0003-otra-pasada"))).toBe(false);
        });

        it("abandons the open changeset on --override and pulls only the --ids asked for", async () => {
            const { out } = await editor("new", "Otra pasada", "--override", "--ids=posts-101");
            const [opened] = out;
            const id = /Opened (\S+) with 1 articles\./.exec(opened ?? "")?.[1];

            expect(id).toBeDefined();
            expect(changeset(id!).keys).toEqual(["posts-101"]);
            expect(
                readFileSync(join(store, "changesets", id!, "base/posts-101.html"), "utf8"),
            ).toBe(POSTS.find(({ id: postId }) => postId === 101)!.content.raw);
            expect(changeset(OPEN).status).toBe("abandoned");
        });

        it("pulls every published post and page when no --ids are given", async () => {
            await rm(join(store, "changesets"), { recursive: true });

            const { out } = await editor("new", "Primera");

            expect(out).toEqual([`Opened 0001-primera with ${POSTS.length} articles.`]);
        });
    });

    describe("todo", () => {
        it("lists the base file of every unscanned article in the open changeset", async () => {
            const { out } = await editor("todo");

            expect(out).toEqual([
                `${OPEN}: 1 left`,
                `${store}/changesets/${OPEN}/base/posts-106.html`,
            ]);
        });

        it("refuses when no changeset is open", async () => {
            await rm(join(store, "changesets", OPEN), { recursive: true });

            const { code } = await editor("todo");

            expect(code).toBe(1);
        });
    });

    describe("scanned", () => {
        it("marks the keys processed in the open changeset", async () => {
            const { out } = await editor("scanned", "posts-106");

            expect(out).toEqual(["7/7 scanned."]);
            expect(changeset(OPEN).scanned).toContain("posts-106");
        });

        it("refuses a key the open changeset doesn't hold", async () => {
            const { err, code } = await editor("scanned", "posts-999");

            expect(err.join("\n")).toContain("posts-999");
            expect(code).toBe(1);
            expect(changeset(OPEN).scanned).not.toContain("posts-999");
        });
    });

    it("validate warns on a proposal that changed the block markers", async () => {
        const { out } = await editor("validate");

        expect(out).toContain("WARNING posts-104: block markers differ from base.");
    });

    it("validate deletes a proposal that changes nothing", async () => {
        const proposed = join(store, "changesets", OPEN, "proposed/posts-102.html");

        cpSync(join(store, "changesets", OPEN, "base/posts-102.html"), proposed);

        const { out } = await editor("validate");

        expect(out).toContain("Removed 1 no-op proposals: posts-102.");
        expect(existsSync(proposed)).toBe(false);
    });

    it("status counts each changeset's articles by state", async () => {
        const { out } = await editor("status");

        expect(out).toEqual([
            expect.stringMatching(/^0001-ortografia \[closed\] .* applied 2$/),
            `${OPEN} [open] · scanned 6/7 · proposals 5 · review requested 1 · unreviewed 2 · seen 1 · confirmed 2 · rejected 0 · applied 0`,
        ]);
    });
});
