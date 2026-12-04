import { describe, expect, it } from "vitest";
import {
    orderOf,
    toAlbum,
    toAlbumSlug,
    toFolders,
    toPhotos,
    toTitle,
} from "#core/adapters/providers/imagekit/ImageKitMappers";
import type {
    ImageKitFile,
    ImageKitFolder,
    ImageKitItem,
} from "#core/adapters/providers/imagekit/ImageKitApi";

const file = (name: string, overrides: Partial<ImageKitFile> = {}): ImageKitFile => ({
    type: "file",
    fileId: name,
    name,
    filePath: `/travel/${name}`,
    url: `https://ik.test/travel/${name}?updatedAt=1`,
    fileType: "image",
    width: 1333,
    height: 2000,
    tags: null,
    customMetadata: {},
    ...overrides,
});

const folder = (name: string): ImageKitFolder => ({
    type: "folder",
    folderId: `id-${name}`,
    name,
    folderPath: `/work/${name}`,
});

const namesOf = (items: ImageKitItem[]): string[] => toPhotos(items).map(({ id }) => id);

describe("orderOf", () => {
    it.each([
        ["01", 1],
        ["10-MAURIA", 10],
        ["08 - CLOSET BARCELONA", 8],
        ["00", 0],
        ["000", 0],
        ["9256 - 2023.12.14 - Kodak Ektar 100-5", 9256],
    ])("reads %o as %i", (name, order) => {
        expect(orderOf(name)).toBe(order);
    });

    it.each(["_E7A3865", "PORTADA_E7A3859", "16_08_2023_0017", "L&M", ""])(
        "reads %o as unnumbered, ahead of every number",
        (name) => {
            expect(orderOf(name)).toBeLessThan(orderOf("00"));
        },
    );
});

describe("toTitle and toAlbumSlug", () => {
    it.each([
        ["01-GABRIELA", "GABRIELA", "gabriela"],
        ["14-JAVIER-GUIJARRO", "JAVIER GUIJARRO", "javier-guijarro"],
        ["35-SARAH-&-ALICE", "SARAH & ALICE", "sarah-&-alice"],
        ["13-CARNER BARCELONA", "CARNER BARCELONA", "carner-barcelona"],
        ["08 - CLOSET BARCELONA", "CLOSET BARCELONA", "closet-barcelona"],
        ["L&M", "L&M", "l&m"],
    ])("names the folder %o %o at /%s, as the old site did", (name, title, slug) => {
        expect(toTitle(name)).toBe(title);
        expect(toAlbumSlug(toTitle(name))).toBe(slug);
    });
});

describe("toPhotos", () => {
    it("sorts by leading number, with unnumbered names first and ties in the order listed", () => {
        const items = [
            file("12.jpg"),
            file("_E7A2.jpg"),
            file("009.jpg"),
            file("000.jpg"),
            file("_E7A1.jpg"),
            file("09.jpg"),
        ];

        expect(namesOf(items)).toEqual([
            "_E7A2.jpg",
            "_E7A1.jpg",
            "000.jpg",
            "009.jpg",
            "09.jpg",
            "12.jpg",
        ]);
    });

    it("reads the size ImageKit stored, so nothing has to probe it in the browser", () => {
        expect(toPhotos([file("01.jpg", { width: 1600, height: 1200 })])[0]).toMatchObject({
            width: 1600,
            height: 1200,
        });
    });

    it("marks a photo featured only through the front tag, never through its name", () => {
        const photos = toPhotos([
            file("01.jpg", { tags: ["front", "summer"] }),
            file("02-PORTADA_E7A1.jpg", { tags: ["summer"] }),
        ]);

        expect(photos.map(({ featured }) => featured)).toEqual([true, false]);
    });

    it("keys alt text by the locale its metadata field names, dropping blank and non-text values", () => {
        const [photo] = toPhotos([
            file("01.jpg", { customMetadata: { en: " A bride ", es: "", rating: 4 } }),
        ]);

        expect(photo?.alt).toEqual({ en: "A bride" });
    });

    it("has no alt at all when ImageKit holds none, so the app's default applies", () => {
        expect(toPhotos([file("01.jpg", { customMetadata: undefined })])[0]?.alt).toEqual({});
    });

    it.each<[string, Partial<ImageKitFile>]>([
        ["a non-image", { fileType: "non-image" }],
        ["an image with no stored width", { width: undefined }],
        ["an image with no stored height", { height: 0 }],
    ])("leaves out %s, which would need probing to lay out", (_, overrides) => {
        expect(toPhotos([file("01.jpg", overrides)])).toEqual([]);
    });

    it("leaves out folders", () => {
        expect(toPhotos([folder("01-GABRIELA")])).toEqual([]);
    });
});

describe("toFolders and toAlbum", () => {
    it("orders subfolders by their leading number and leaves files out", () => {
        const folders = toFolders([folder("10-MAURIA"), file("01.jpg"), folder("02-L&M")]);

        expect(folders.map(({ name }) => name)).toEqual(["02-L&M", "10-MAURIA"]);
    });

    it("builds an album from a folder and the files listed inside it", () => {
        expect(toAlbum(folder("01-GABRIELA"), [file("02.jpg"), file("01.jpg")])).toMatchObject({
            id: "id-01-GABRIELA",
            slug: "gabriela",
            title: "GABRIELA",
            photos: [{ id: "01.jpg" }, { id: "02.jpg" }],
        });
    });
});
