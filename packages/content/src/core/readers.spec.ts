import { describe, expect, it, vi } from "vitest";
import ImageKitProvider from "#core/adapters/providers/imagekit/ImageKitProvider";
import WordpressProvider from "#core/adapters/providers/wordpress/WordpressProvider";
import { UndefinedResourceError } from "#core/domain/errors";
import { isEntryReader } from "#core/ports/EntryReader";
import { isGalleryReader } from "#core/ports/GalleryReader";
import type { HttpClient } from "#core/ports/HttpClient";
import { isTermReader } from "#core/ports/TermReader";
import { readerOf, resourcesOf } from "#core/readers";

const get = vi.fn();
const http: HttpClient = { get };

const wordpress = new WordpressProvider({ baseURL: "https://wp.test" }, http);
const imagekit = new ImageKitProvider(
    { baseURL: "https://api.imagekit.io/v1", options: { privateKey: "private_test" } },
    http,
);

describe("resourcesOf", () => {
    it("reads what a vendor holds off the reader ports it implements", () => {
        expect(resourcesOf(wordpress)).toEqual(["posts", "pages", "categories", "tags"]);
        expect(resourcesOf(imagekit)).toEqual(["galleries"]);
    });
});

describe("readerOf", () => {
    it("hands back the provider as the reader the resource needs", () => {
        expect(readerOf(imagekit, isGalleryReader, "galleries")).toBe(imagekit);
        expect(readerOf(wordpress, isTermReader, "tags")).toBe(wordpress);
    });

    it.each([
        ["entries", () => readerOf(imagekit, isEntryReader, "posts"), /Available: galleries/],
        ["terms", () => readerOf(imagekit, isTermReader, "tags"), /Available: galleries/],
        [
            "galleries",
            () => readerOf(wordpress, isGalleryReader, "galleries"),
            /Available: posts, pages, categories, tags/,
        ],
    ])("404s %s from a vendor that holds none, naming what it does hold", (_, read, holds) => {
        expect(read).toThrow(UndefinedResourceError);
        expect(read).toThrow(holds);
        expect(get).not.toHaveBeenCalled();
    });
});
