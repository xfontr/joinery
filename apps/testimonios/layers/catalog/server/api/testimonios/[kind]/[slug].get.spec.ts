import { fakeEntry, fakeTerm } from "@joinery/content/testing";
import { stubNitro } from "@joinery/configs/vitest/utils/nitro";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Libro } from "#layers/catalog/shared/types/Libro";
import type { Testimonio } from "#layers/catalog/shared/types/Testimonio";
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";

const nitro = vi.hoisted(() => ({
    getEntry: vi.fn(),
    indexes: {} as Record<string, TestimonioSummary[]>,
    inside: [] as TestimonioSummary[],
    libros: [] as Libro[],
    params: {} as Record<string, string>,
}));

stubNitro();
vi.stubGlobal("defineCachedFunction", (fn: unknown) => fn);
vi.stubGlobal("useRuntimeConfig", () => ({ catalog: { cache: {} } }));
vi.stubGlobal("getRouterParam", (_event: unknown, name: string) => nitro.params[name]);
vi.stubGlobal("useContent", () => ({ getEntry: nitro.getEntry }));
vi.mock("#layers/catalog/server/services/catalogIndex", async (original) => ({
    ...(await original()),
    getTestimonioIndex: (_event: unknown, kind: string) =>
        Promise.resolve(nitro.indexes[kind] ?? []),
    getVolumeLibros: () => Promise.resolve(nitro.libros),
    getVolumeProtagonists: () => Promise.resolve(nitro.inside),
}));

const handler = (await import("./[slug].get")).default as unknown as (
    event: unknown,
) => Promise<Testimonio>;

// A term `VOLUMES` maps to the volume page `/crisi-i-perspectiva/`
const TERM = "crisi-i-perspectiva";

const ON_CRISI = [fakeTerm({ resource: "volumen", slug: TERM, name: TERM })];

const summary = (name: string, kind = "entrevista", term = TERM): TestimonioSummary =>
    ({
        kind,
        name,
        slug: name,
        path: `/${kind}/${name}/`,
        volumes: [
            { slug: term, name: term, path: term === TERM ? "/crisi-i-perspectiva/" : undefined },
        ],
    }) as TestimonioSummary;

const CRISI: Libro = {
    slug: "crisi-i-perspectiva",
    path: "/crisi-i-perspectiva/",
    title: "Crisi i Perspectiva",
    series: "TH",
    html: "",
    textLength: 0,
    protagonists: [],
};

const names = (count: number): string[] =>
    Array.from({ length: count }, (_, index) => `p${String(index).padStart(2, "0")}`);

beforeEach(() => {
    nitro.params = { kind: "entrevista", slug: "p00" };
    nitro.getEntry.mockImplementation((_kind: string, slug: string) =>
        Promise.resolve(fakeEntry({ slug, title: slug, terms: [] })),
    );
    nitro.libros = [CRISI];
});

describe("GET /api/testimonios/:kind/:slug", () => {
    it("names the volume page it is listed on, and the others listed there", async () => {
        nitro.indexes = { entrevista: [summary("ana")], prologo: [] };
        nitro.inside = [summary("ana"), summary("berta", "prologo")];
        nitro.getEntry.mockResolvedValue(
            fakeEntry({
                slug: "ana",
                title: "ana",
                terms: ON_CRISI,
            }),
        );

        const { book } = await handler({});

        expect([book?.path, book?.peers.map(({ name }) => name)]).toEqual([
            "/crisi-i-perspectiva/",
            ["berta"],
        ]);
    });

    it("takes its peers from around it A to Z, never itself, and as many near the end of the list", async () => {
        const all = names(60);

        nitro.indexes = { entrevista: all.map((name) => summary(name)), prologo: [] };
        nitro.inside = nitro.indexes.entrevista ?? [];

        for (const [slug, first, last] of [
            ["p30", "p18", "p42"],
            ["p59", "p35", "p58"],
        ] as const) {
            nitro.params.slug = slug;
            nitro.getEntry.mockResolvedValue(fakeEntry({ slug, title: slug, terms: ON_CRISI }));

            const peers = (await handler({})).book?.peers.map(({ name }) => name) ?? [];

            expect([peers.length, peers[0], peers.at(-1), peers.includes(slug)]).toEqual([
                24,
                first,
                last,
                false,
            ]);
        }
    });

    it("leaves the book out for a testimonio on no volume page", async () => {
        nitro.indexes = { entrevista: [summary("ana", "entrevista", "proleg")], prologo: [] };

        expect((await handler({})).book).toBeUndefined();
    });
});
