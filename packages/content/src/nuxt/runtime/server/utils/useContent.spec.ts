import { beforeEach, describe, expect, it, vi } from "vitest";
import type { H3Event } from "h3";
import type { CacheOptions } from "nitropack/types";
import { FetchError } from "ofetch";
import { contentKey } from "#core/contentKey";
import type { VendorConfig } from "#core/registry";

const nitro = vi.hoisted(() => ({
    vendor: undefined as VendorConfig | undefined,
    calls: [] as { name: string; key: string; event: unknown }[],
    cache: {
        list: { maxAge: 120, swr: false },
        item: { maxAge: 480, swr: true },
    },
}));

const transport = vi.hoisted(() => ({ create: vi.fn(), raw: vi.fn() }));

vi.mock("nitropack/runtime", () => ({
    defineCachedFunction: (fn: (...args: unknown[]) => unknown, options: CacheOptions) => {
        return async (...args: unknown[]) => {
            nitro.calls.push({
                name: options.name!,
                key: await options.getKey!(...args),
                event: args[0],
            });

            return fn(...args);
        };
    },
    useRuntimeConfig: () => ({ content: { vendor: nitro.vendor, cache: nitro.cache } }),
}));

// Only the instance is replaced: FetchError stays real, since that is what the client maps a status off
vi.mock("ofetch", async (importOriginal) => ({
    ...(await importOriginal<typeof import("ofetch")>()),
    ofetch: { create: transport.create },
}));

const { useContent } = await import("./useContent");

const EVENT = { context: {} } as H3Event;

const ENTRY = {
    id: 7,
    slug: "hello-world",
    title: { rendered: "Hello" },
    content: { rendered: "<p>Body</p>" },
};

const respond = (data: unknown, headers: Record<string, string> = {}) => {
    transport.raw.mockResolvedValue({ _data: data, headers: new Headers(headers) });
};

const upstreamStatus = (status: number) => {
    transport.raw.mockRejectedValue(
        Object.assign(new FetchError("upstream said no"), {
            response: { status } as unknown as FetchError["response"],
        }),
    );
};

const keyOf = (name: string): string | undefined =>
    nitro.calls.filter((call) => call.name === name).at(-1)?.key;

beforeEach(() => {
    vi.clearAllMocks();
    nitro.calls = [];
    nitro.vendor = { name: "wordpress", baseURL: "https://wp.test/" };
    transport.create.mockReturnValue({ raw: transport.raw });
    respond([ENTRY], { "x-wp-total": "12", "x-wp-totalpages": "2" });
});

describe("useContent", () => {
    it("lists entries from the configured vendor", async () => {
        const page = await useContent(EVENT).listEntries("posts", {
            page: 2,
            perPage: 6,
            term: { resource: "categories", id: "12" },
        });

        expect(page).toMatchObject({ page: 2, perPage: 6, total: 12, totalPages: 2 });
        expect(page.items[0]).toMatchObject({ id: "7", slug: "hello-world" });
        expect(transport.create).toHaveBeenCalledWith({ baseURL: "https://wp.test/" });
        expect(transport.raw).toHaveBeenCalledWith(
            "/wp-json/wp/v2/posts",
            expect.objectContaining({
                headers: undefined,
                query: expect.objectContaining({
                    page: 2,
                    per_page: 6,
                    categories: "12",
                }) as unknown,
            }),
        );
    });

    // WordPress has no single-document endpoint, so the inherited one-item list is what serves this
    it("gets the one entry a slug names", async () => {
        await expect(useContent(EVENT).getEntry("posts", "hello-world")).resolves.toMatchObject({
            id: "7",
            slug: "hello-world",
        });

        expect(transport.raw).toHaveBeenCalledWith(
            "/wp-json/wp/v2/posts",
            expect.objectContaining({
                headers: undefined,
                query: expect.objectContaining({ per_page: 1, slug: "hello-world" }) as unknown,
            }),
        );
    });

    it("404s a slug that matches nothing", async () => {
        respond([]);

        await expect(useContent(EVENT).getEntry("posts", "nope")).rejects.toMatchObject({
            statusCode: 404,
        });
    });

    it.each([
        ["page 0", () => useContent(EVENT).listEntries("posts", { page: 0 })],
        [
            "a page that is not a number",
            () => useContent(EVENT).listEntries("posts", { page: Number.NaN }),
        ],
        ["perPage 999", () => useContent(EVENT).listTerms("tags", { perPage: 999 })],
        [
            "an unknown taxonomy",
            () =>
                useContent(EVENT).listEntries("posts", {
                    term: { resource: "authors", id: "1" },
                } as never),
        ],
        ["an empty slug", () => useContent(EVENT).getEntry("posts", " ")],
    ])("refuses %s without keying it or asking the vendor", async (_, read) => {
        await expect(read()).rejects.toMatchObject({
            statusCode: expect.any(Number) as unknown,
        });
        expect(nitro.calls).toEqual([]);
        expect(transport.raw).not.toHaveBeenCalled();
    });

    it("500s an unregistered vendor, naming the ones that exist", async () => {
        nitro.vendor = { name: "contentful" } as unknown as VendorConfig;

        await expect(useContent(EVENT).listEntries("posts")).rejects.toMatchObject({
            statusCode: 500,
        });
        await expect(useContent(EVENT).listEntries("posts")).rejects.toThrow(/wordpress/);
        expect(transport.raw).not.toHaveBeenCalled();
    });

    it("500s unset vendor config, naming what is missing instead of blaming the vendor", async () => {
        nitro.vendor = { name: "wordpress", baseURL: "" };

        await expect(useContent(EVENT).getEntry("posts", "hello-world")).rejects.toMatchObject({
            statusCode: 500,
            statusMessage: expect.stringContaining("baseURL is not an absolute URL") as unknown,
        });
        expect(transport.raw).not.toHaveBeenCalled();
    });

    it("502s when the vendor cannot be reached, keeping the failure as the cause", async () => {
        const cause = new Error("connect ECONNREFUSED");
        transport.raw.mockRejectedValue(cause);

        await expect(useContent(EVENT).listEntries("posts")).rejects.toMatchObject({
            statusCode: 502,
            cause,
        });
    });

    it("relays an upstream 404, which answers the request that was actually made", async () => {
        upstreamStatus(404);

        await expect(useContent(EVENT).listEntries("posts")).rejects.toMatchObject({
            statusCode: 404,
        });
    });

    it.each([401, 403, 500])(
        "reports an upstream %i as a gateway failure of ours",
        async (status) => {
            upstreamStatus(status);

            await expect(useContent(EVENT).getEntry("posts", "hello-world")).rejects.toMatchObject({
                statusCode: 502,
            });
        },
    );

    it("never names the vendor endpoint in the status it settles on", async () => {
        transport.raw.mockRejectedValue(
            new Error("connect ECONNREFUSED https://wp.test/wp-json/wp/v2/posts"),
        );

        await expect(useContent(EVENT).listEntries("posts")).rejects.toMatchObject({
            statusMessage: expect.not.stringContaining("wp.test") as unknown,
        });
    });

    it("lets a failure it cannot diagnose through untouched, rather than blaming the vendor", async () => {
        const cause = new Error("adapter is broken");
        transport.create.mockImplementation(() => {
            throw cause;
        });

        await expect(useContent(EVENT).listEntries("posts")).rejects.toBe(cause);
    });
});

describe("the list cache", () => {
    it("keys off the vendor, the resource and the normalised query", async () => {
        await useContent(EVENT).listEntries("posts", { page: 2, perPage: 6 });

        expect(keyOf("content-entry-list")).toBe(
            contentKey(nitro.vendor!, "posts", { page: 2, perPage: 6 }),
        );
    });

    it.each([{}, { page: 1 }, { page: 1, perPage: 10 }, { search: "  " }])(
        "gives %o the same entry as the first page",
        async (query) => {
            await useContent(EVENT).listEntries("posts");
            const firstPage = keyOf("content-entry-list");

            await useContent(EVENT).listEntries("posts", query);

            expect(keyOf("content-entry-list")).toBe(firstPage);
        },
    );

    it("hands the cache the request, so a stale refresh can outlive the response", async () => {
        await useContent(EVENT).listEntries("posts");

        expect(nitro.calls[0]?.event).toBe(EVENT);
    });
});

describe("the item cache", () => {
    it("keys off the vendor, the resource and the trimmed slug", async () => {
        await useContent(EVENT).getEntry("posts", " hello-world ");

        expect(keyOf("content-entry")).toBe(
            contentKey(nitro.vendor!, "posts", { slug: "hello-world" }),
        );
    });
});

describe("the gallery read", () => {
    const IMAGEKIT: VendorConfig = {
        name: "imagekit",
        baseURL: "https://api.imagekit.test/v1",
        options: { privateKey: "private_test" },
    };

    const FOLDERS: Record<string, unknown[]> = {
        "/": [{ type: "folder", folderId: "1", name: "home", folderPath: "/home" }],
        "/home": [
            {
                type: "file",
                fileId: "7",
                name: "01.jpg",
                filePath: "/home/01.jpg",
                url: "https://ik.test/home/01.jpg",
                fileType: "image",
                width: 1333,
                height: 2000,
            },
        ],
    };

    beforeEach(() => {
        nitro.vendor = IMAGEKIT;
        transport.raw.mockImplementation((_url: string, { query }: { query: { path: string } }) =>
            Promise.resolve({ _data: FOLDERS[query.path] ?? [], headers: new Headers() }),
        );
    });

    it("gets the gallery a slug names, keyed off the vendor and the trimmed slug", async () => {
        await expect(useContent(EVENT).getGallery(" home ")).resolves.toMatchObject({
            slug: "home",
            photos: [{ id: "7", width: 1333, height: 2000 }],
        });

        expect(keyOf("content-gallery")).toBe(contentKey(IMAGEKIT, "galleries", { slug: "home" }));
    });

    it("404s entries from a vendor that holds only galleries, without asking it", async () => {
        await expect(useContent(EVENT).listEntries("posts")).rejects.toMatchObject({
            statusCode: 404,
        });
        await expect(useContent(EVENT).listEntries("posts")).rejects.toThrow(
            /Available: galleries/,
        );
        expect(transport.raw).not.toHaveBeenCalled();
    });

    it("refuses an empty slug without keying it or asking the vendor", async () => {
        await expect(useContent(EVENT).getGallery(" ")).rejects.toMatchObject({
            statusCode: 400,
        });
        expect(nitro.calls).toEqual([]);
        expect(transport.raw).not.toHaveBeenCalled();
    });
});
