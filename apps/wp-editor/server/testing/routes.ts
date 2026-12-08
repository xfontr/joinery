import { cpSync, readFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { stubNitro } from "@joinery/configs/vitest/utils/nitro";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, beforeEach, vi } from "vitest";
import { wordpressHandlers } from "../../mocks/wordpress.ts";
import type { ItemKey } from "../../shared/types/ItemKey.ts";
import type { WpPost } from "../adapters/wordpress.ts";
import { createStore } from "../adapters/store.ts";
import { refusing, useStore, useWordPress } from "../utils/editor.ts";
import { parseKey } from "../utils/itemKey.ts";

const MOCKS = resolve(import.meta.dirname, "../../mocks");
const BASE_URL = "https://blog.test";

/** What a route reads off its event, through the stubbed `getRouterParam` and `readBody`. */
export interface RouteEvent {
    params?: Record<string, string>;
    body?: unknown;
}

/**
 * Gives each test of a route spec a fresh copy of `mocks/`: the store, and WordPress faked by the
 * dev handlers at the URL the route reads. Call it before the dynamic `import()` of the route.
 */
export const onMocks = () => {
    let root = "";
    const wordpress = setupServer();
    const postsFile = () => join(root, "wordpress.json");

    stubNitro();
    vi.stubGlobal("getRouterParam", (event: RouteEvent, name: string) => event.params?.[name]);
    vi.stubGlobal("readBody", (event: RouteEvent) => Promise.resolve(event.body));
    vi.stubGlobal("useRuntimeConfig", () => ({
        editor: { store: join(root, "store") },
        wordpress: { baseURL: BASE_URL, username: "editora", applicationPassword: "abcd efgh" },
    }));
    vi.stubGlobal("useStore", useStore);
    vi.stubGlobal("useWordPress", useWordPress);
    vi.stubGlobal("refusing", refusing);

    beforeAll(() => {
        wordpress.listen({ onUnhandledFrame: "error" });
    });

    afterAll(() => {
        wordpress.close();
    });

    beforeEach(async () => {
        root = await mkdtemp(join(tmpdir(), "wp-editor-route-"));
        cpSync(join(MOCKS, "store"), join(root, "store"), { recursive: true });
        cpSync(join(MOCKS, "wordpress.json"), postsFile());
        wordpress.resetHandlers(...wordpressHandlers(BASE_URL, postsFile()));
    });

    afterEach(async () => {
        await rm(root, { recursive: true, force: true });
    });

    return {
        store: () => createStore(join(root, "store")),
        /** The article's `content.raw` as the fake WordPress holds it now. */
        live: (key: ItemKey): string => {
            const { type, id } = parseKey(key)!;
            const posts = JSON.parse(readFileSync(postsFile(), "utf8")) as WpPost[];

            return posts.find((post) => post.id === id && `${post.type}s` === type)!.content.raw;
        },
    };
};
