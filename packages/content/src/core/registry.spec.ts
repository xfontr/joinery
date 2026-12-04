import { describe, expect, it, vi } from "vitest";
import createProvider, { isVendorName, VENDOR_NAMES, type VendorConfig } from "./registry";
import WordpressProvider from "./adapters/providers/wordpress/WordpressProvider";
import type { Resource } from "./domain/content";
import {
    MisconfiguredVendorError,
    UndefinedResourceError,
    UndefinedVendorError,
} from "./domain/errors";
import type ContentProvider from "./ports/ContentProvider";
import type { HttpClient } from "./ports/HttpClient";

const get = vi.fn().mockResolvedValue({ data: [], headers: new Headers() });
const http: HttpClient = { get };

const wordpress = {
    name: "wordpress",
    baseURL: "https://wp.test/",
} as const satisfies VendorConfig;

describe("createProvider", () => {
    it("builds the provider the config names, from that vendor's own config", async () => {
        const provider = await createProvider(wordpress, http);

        expect(provider).toBeInstanceOf(WordpressProvider);
        expect(provider.baseURL).toBe(wordpress.baseURL);
        expect(provider.options).toEqual({});
    });

    it("hands the transport to the provider, so it can never be built unable to fetch", async () => {
        const provider = await createProvider(wordpress, http);

        await provider.listEntries("posts");

        expect(get).toHaveBeenCalled();
    });

    it("rejects an unregistered vendor name instead of returning a broken provider", async () => {
        const vendor = {
            name: "contentful",
            baseURL: "https://wp.test/",
        } as unknown as VendorConfig;

        await expect(createProvider(vendor, http)).rejects.toThrow(UndefinedVendorError);
        await expect(createProvider(vendor, http)).rejects.toThrow(/"contentful".*wordpress/);
    });

    it.each<unknown>([undefined, null, {}])("rejects %o as config the same way", async (vendor) => {
        await expect(createProvider(vendor as VendorConfig, http)).rejects.toThrow(
            UndefinedVendorError,
        );
    });

    it("rejects a registered vendor whose config cannot work, rather than returning it", async () => {
        await expect(createProvider({ name: "wordpress", baseURL: "" }, http)).rejects.toThrow(
            MisconfiguredVendorError,
        );
        await expect(createProvider({ name: "wordpress", baseURL: "" }, http)).rejects.toThrow(
            /baseURL is not an absolute URL/,
        );
    });
});

describe("the registered vendors", () => {
    it("are the ones the config type offers", () => {
        expect(VENDOR_NAMES).toEqual(["imagekit", "wordpress"]);
    });

    it.each(VENDOR_NAMES)("recognise %s as a vendor name", (name) => {
        expect(isVendorName(name)).toBe(true);
    });

    it.each([undefined, "", "  ", "WORDPRESS", "wordpres", "contentful"])(
        "do not recognise %o",
        (name) => {
            expect(isVendorName(name)).toBe(false);
        },
    );
});

const CONFIGS = {
    imagekit: { name: "imagekit", baseURL: "https://api.test/", options: { privateKey: "key" } },
    wordpress,
} as const satisfies Record<(typeof VENDOR_NAMES)[number], VendorConfig>;

const READS = {
    posts: (provider) => provider.listEntries("posts"),
    pages: (provider) => provider.listEntries("pages"),
    categories: (provider) => provider.listTerms("categories"),
    tags: (provider) => provider.listTerms("tags"),
    galleries: (provider) => provider.getGallery("work"),
} as const satisfies Record<Resource, (provider: ContentProvider) => Promise<unknown>>;

// A vendor lists its resources and overrides their reads separately, and the two can drift apart
describe.each(VENDOR_NAMES)("%s", (name) => {
    it("overrides the read for every resource it lists, so none 404s as undefined", async () => {
        const offline: HttpClient = { get: vi.fn().mockRejectedValue(new Error("offline")) };
        const provider = await createProvider(CONFIGS[name], offline);

        for (const resource of provider.resources) {
            await expect(READS[resource](provider)).rejects.not.toThrow(UndefinedResourceError);
        }
    });
});
