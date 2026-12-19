import { setupServer } from "msw/node";
import { ofetch } from "ofetch";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { OfetchHttpClient } from "#core/adapters/clients/OfetchHttpClient";
import { NotFoundError } from "#core/domain/errors";
import createProvider from "#core/registry";
import { fakeAlbum, fakeGallery, fakePhoto } from "./factories";
import { imagekitHandlers } from "./imagekit";

const BASE_URL = "https://api.imagekit.test/v1";

const HOME = fakeGallery({
    slug: "home",
    photos: [
        fakePhoto({ alt: { en: "A bride", es: "Una novia" } }),
        fakePhoto({ width: 1600, height: 1200 }),
        fakePhoto({ alt: {} }),
    ],
});

const WORK = fakeGallery({
    slug: "work",
    photos: [],
    albums: [fakeAlbum({ title: "SARAH & ALICE" }), fakeAlbum(), fakeAlbum()],
});

const server = setupServer(...imagekitHandlers(BASE_URL, [HOME, WORK]));

const provider = (privateKey = "private_test") =>
    createProvider(
        { name: "imagekit", baseURL: BASE_URL, options: { privateKey } },
        new OfetchHttpClient(ofetch.create({ baseURL: BASE_URL })),
    );

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterAll(() => server.close());

describe("the fake ImageKit", () => {
    it("round-trips a gallery of photos through the provider unchanged, order included", async () => {
        await expect((await provider()).getGallery("home")).resolves.toEqual(HOME);
    });

    it("round-trips a gallery of albums, each slug the one the provider derives", async () => {
        await expect((await provider()).getGallery("work")).resolves.toEqual(WORK);
    });

    it("misses a gallery it holds no folder for with the provider's own NotFoundError", async () => {
        await expect((await provider()).getGallery("travel")).rejects.toBeInstanceOf(NotFoundError);
    });

    it("refuses a request without credentials the way ImageKit does", async () => {
        const response = await fetch(`${BASE_URL}/files?path=/home`);

        expect(response.status).toBe(401);
    });

    it("refuses a page larger than ImageKit allows", async () => {
        const response = await fetch(`${BASE_URL}/files?path=/home&limit=1001`, {
            headers: { Authorization: `Basic ${btoa("private_test:")}` },
        });

        expect(response.status).toBe(400);
    });

    it("lists only files when no type is asked for, as ImageKit does", async () => {
        const response = await fetch(`${BASE_URL}/files?path=/work`, {
            headers: { Authorization: `Basic ${btoa("private_test:")}` },
        });

        await expect(response.json()).resolves.toEqual([]);
    });
});
