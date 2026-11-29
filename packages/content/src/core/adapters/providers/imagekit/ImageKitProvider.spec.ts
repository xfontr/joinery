import { beforeEach, describe, expect, it, vi } from "vitest";
import ImageKitProvider from "./ImageKitProvider";
import {
    MisconfiguredVendorError,
    NotFoundError,
    UndefinedResourceError,
} from "#core/domain/errors";
import type { HttpClient, RequestOptions } from "#core/ports/HttpClient";
import type { ImageKitItem } from "./ImageKitTypes";

const PRIVATE_KEY = "private_test";

const folder = (name: string, folderPath: string): ImageKitItem => ({
    type: "folder",
    folderId: `id-${name}`,
    name,
    folderPath,
});

const file = (name: string, folderPath: string): ImageKitItem => ({
    type: "file",
    fileId: `${folderPath}/${name}`,
    name,
    filePath: `${folderPath}/${name}`,
    url: `https://ik.test${folderPath}/${name}`,
    fileType: "image",
    width: 1000,
    height: 1400,
});

const ACCOUNT: Record<string, ImageKitItem[]> = {
    "/": [folder("home", "/home"), folder("work", "/work")],
    "/home": [file("02.jpg", "/home"), file("01.jpg", "/home")],
    "/work": [folder("2-AISHA", "/work/2-AISHA"), folder("01-GABRIELA", "/work/01-GABRIELA")],
    "/work/01-GABRIELA": [file("01.jpg", "/work/01-GABRIELA")],
    "/work/2-AISHA": [file("01.jpg", "/work/2-AISHA"), file("02.jpg", "/work/2-AISHA")],
};

const serve =
    (pageOf: (path: string, skip: number) => ImageKitItem[]) =>
    (_url: string, options?: RequestOptions) =>
        Promise.resolve({
            data: pageOf(String(options?.query?.path), Number(options?.query?.skip)),
            headers: new Headers(),
        });

const get = vi.fn(serve((path) => ACCOUNT[path] ?? []));
const http: HttpClient = { get } as HttpClient;

const build = (privateKey = PRIVATE_KEY) =>
    new ImageKitProvider({ baseURL: "https://api.imagekit.io/v1", options: { privateKey } }, http);

beforeEach(() => {
    vi.clearAllMocks();
    get.mockImplementation(serve((path) => ACCOUNT[path] ?? []));
});

describe("ImageKitProvider", () => {
    describe("addressing the vendor", () => {
        it("lists a folder's files and subfolders, authenticated with the private key alone", async () => {
            await build().getGallery("home");

            expect(get).toHaveBeenCalledWith("/files", {
                headers: { Authorization: `Basic ${btoa(`${PRIVATE_KEY}:`)}` },
                query: { path: "/home", type: "all", limit: 1000, skip: 0 },
            });
        });

        it("keeps asking for the next page while ImageKit answers a full one", async () => {
            const full = Array.from({ length: 1000 }, (_, index) => file(`${index}.jpg`, "/home"));
            get.mockImplementation(
                serve((path, skip) => {
                    if (path === "/") return ACCOUNT["/"]!;

                    return skip === 0 ? full : [file("1000.jpg", "/home")];
                }),
            );

            const { photos } = await build().getGallery("home");

            expect(photos).toHaveLength(1001);
            expect(get).toHaveBeenCalledWith("/files", {
                headers: expect.any(Object) as unknown,
                query: { path: "/home", type: "all", limit: 1000, skip: 1000 },
            });
        });
    });

    describe("getGallery", () => {
        it("reads a flat folder as a gallery of photos in display order", async () => {
            const gallery = await build().getGallery("home");

            expect(gallery).toMatchObject({ slug: "home", albums: [] });
            expect(gallery.photos.map(({ id }) => id)).toEqual(["/home/01.jpg", "/home/02.jpg"]);
        });

        it("reads each subfolder as an album with its own photos, in display order", async () => {
            const { photos, albums } = await build().getGallery("work");

            expect(photos).toEqual([]);
            expect(albums).toMatchObject([
                {
                    slug: "gabriela",
                    title: "GABRIELA",
                    photos: [{ id: "/work/01-GABRIELA/01.jpg" }],
                },
                {
                    slug: "aisha",
                    photos: [{ id: "/work/2-AISHA/01.jpg" }, { id: "/work/2-AISHA/02.jpg" }],
                },
            ]);
        });

        it.each(["travel", "work/01-GABRIELA", ""])(
            "404s %o, which is no top-level folder, rather than serving it empty",
            async (slug) => {
                await expect(build().getGallery(slug)).rejects.toBeInstanceOf(NotFoundError);
            },
        );
    });

    it.each([
        ["entries", () => build().listEntries("posts")],
        ["terms", () => build().listTerms("tags")],
    ])("refuses %s, which ImageKit doesn't hold, naming galleries instead", async (_, read) => {
        await expect(read()).rejects.toBeInstanceOf(UndefinedResourceError);
        await expect(read()).rejects.toThrow(/Available: galleries/);
        expect(get).not.toHaveBeenCalled();
    });

    it.each(["", "   ", undefined])("refuses to exist with %o as the private key", (privateKey) => {
        const misconfigured = () =>
            new ImageKitProvider(
                { baseURL: "https://api.imagekit.io/v1", options: { privateKey } as never },
                http,
            );

        expect(misconfigured).toThrow(MisconfiguredVendorError);
        expect(misconfigured).toThrow(/options\.privateKey is empty/);
    });
});
