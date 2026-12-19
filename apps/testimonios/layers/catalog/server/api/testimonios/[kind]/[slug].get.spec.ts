import { fakeEntry } from "@joinery/content/testing";
import { stubNitro } from "@joinery/configs/vitest/utils/nitro";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Testimonio } from "#layers/catalog/shared/types/Testimonio";

const nitro = vi.hoisted(() => ({
    getEntry: vi.fn(),
    getTestimonioIndex: vi.fn(),
    params: {} as Record<string, string>,
}));

stubNitro();
vi.stubGlobal("getRouterParam", (_event: unknown, name: string) => nitro.params[name]);
vi.stubGlobal("useContent", () => ({ getEntry: nitro.getEntry }));
vi.mock("#layers/catalog/server/services/catalogIndex", () => ({
    getTestimonioIndex: nitro.getTestimonioIndex,
}));

const handler = (await import("./[slug].get")).default as unknown as (
    event: unknown,
) => Promise<Testimonio>;

const PDF = "https://www.testimoniosparalahistoria.com/wp-content/uploads/2020/12/10.pdf";

const neighbour = (slug: string) => ({
    slug,
    name: slug,
    path: `/entrevista/${slug}/`,
    kind: "entrevista",
    volumes: [],
});

beforeEach(() => {
    vi.clearAllMocks();
    nitro.getTestimonioIndex.mockResolvedValue(
        ["alba", "sr-felipe-merino-inaraja", "zapata"].map(neighbour),
    );
    nitro.params = { kind: "entrevista", slug: "sr-felipe-merino-inaraja" };
    nitro.getEntry.mockResolvedValue(
        fakeEntry({
            slug: "sr-felipe-merino-inaraja",
            title: "Sr. Felipe Merino Inaraja",
            body: { format: "html", value: `<a href="${PDF}">Felipe Merino Inaraja</a>` },
        }),
    );
});

describe("GET /api/testimonios/:kind/:slug", () => {
    it("reads the slug from the WordPress type the route names", async () => {
        nitro.params.kind = "prologo";

        await handler({});

        expect(nitro.getEntry).toHaveBeenCalledWith("prologo", "sr-felipe-merino-inaraja");
    });

    it("answers a PDF-only interview with its PDF, so the page can offer the file", async () => {
        expect(await handler({})).toMatchObject({
            name: "Felipe Merino Inaraja",
            path: "/entrevista/sr-felipe-merino-inaraja/",
            body: { format: "pdf", url: PDF },
        });
    });

    it("404s a kind that isn't an interview or a prologue, without asking WordPress", async () => {
        nitro.params.kind = "posts";

        await expect(handler({})).rejects.toMatchObject({ statusCode: 404 });
        expect(nitro.getEntry).not.toHaveBeenCalled();
    });

    it("keeps the content module's status, so a missing interview is a 404 and not a 500", async () => {
        nitro.getEntry.mockRejectedValue(Object.assign(new Error("http"), { statusCode: 404 }));

        await expect(handler({})).rejects.toMatchObject({ statusCode: 404 });
    });

    it("links its neighbours in the A–Z index, so a reader can walk the collection", async () => {
        expect(await handler({})).toMatchObject({
            previous: { name: "alba", path: "/entrevista/alba/" },
            next: { name: "zapata", path: "/entrevista/zapata/" },
        });
    });

    it("leaves the first one without a previous rather than wrapping to the last", async () => {
        nitro.getTestimonioIndex.mockResolvedValue(
            ["sr-felipe-merino-inaraja", "zapata"].map(neighbour),
        );

        const testimonio = await handler({});

        expect([testimonio.previous, testimonio.next?.name]).toEqual([undefined, "zapata"]);
    });
});
