import { fakeEntry, fakeTerm } from "@joinery/content/testing";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";

const nitro = vi.hoisted(() => ({ listEntries: vi.fn() }));

vi.stubGlobal("defineCachedFunction", (fn: unknown) => fn);
vi.stubGlobal("useRuntimeConfig", () => ({ catalog: { cache: { maxAge: 300, swr: false } } }));
vi.stubGlobal("useContent", () => ({ listEntries: nitro.listEntries }));

const { getTestimonioIndex, getVolumeProtagonists } =
    (await import("./catalogIndex")) as unknown as {
        getTestimonioIndex: (event: unknown, kind: string) => Promise<TestimonioSummary[]>;
        getVolumeProtagonists: (event: unknown, slug: string) => Promise<TestimonioSummary[]>;
    };

const ZAPATA = fakeEntry({ title: "Sr. Ramón Zapata" });
const ALBA = fakeEntry({ title: "ÀNGEL ALBA" });
const BOSCH = fakeEntry({ title: "Dra. Bárbara Bosch" });

beforeEach(() => {
    vi.clearAllMocks();
    nitro.listEntries.mockImplementation((_resource: string, { page }: { page: number }) =>
        Promise.resolve({ items: [[ZAPATA], [ALBA], [BOSCH]][page - 1], totalPages: 3 }),
    );
});

describe("getTestimonioIndex", () => {
    it("reads every page of the kind asked for at the content module's ceiling, not just the first", async () => {
        await getTestimonioIndex({}, "prologo");

        expect(nitro.listEntries.mock.calls).toEqual([
            ["prologo", { page: 1, perPage: 50 }],
            ["prologo", { page: 2, perPage: 50 }],
            ["prologo", { page: 3, perPage: 50 }],
        ]);
    });

    it("sorts by name with the honorific off and accents ignored, as the A–Z index reads", async () => {
        const index = await getTestimonioIndex({}, "entrevista");

        expect(index.map(({ name }) => name)).toEqual([
            "Àngel Alba",
            "Bárbara Bosch",
            "Ramón Zapata",
        ]);
    });
});

describe("getVolumeProtagonists", () => {
    const on = (term: string) => [fakeTerm({ resource: "volumen", slug: term, name: term })];
    // `biografies-rellevants` lists the interviews filed under this term
    const TERM = "th-7e-volum-biografies-rellevants-del-nostre-temps";

    it("gathers the interviews and prologues of the volume's terms, A to Z across both", async () => {
        const byKind: Record<string, ReturnType<typeof fakeEntry>[]> = {
            entrevista: [
                fakeEntry({ title: "Zoe Zamora", terms: on(TERM) }),
                fakeEntry({ title: "Otro Otero", terms: on("el-proces") }),
            ],
            prologo: [fakeEntry({ title: "Ana Alba", terms: on(TERM) })],
        };

        nitro.listEntries.mockImplementation((kind: string) =>
            Promise.resolve({ items: byKind[kind] ?? [], totalPages: 1 }),
        );

        const inside = await getVolumeProtagonists({}, "biografies-rellevants");

        expect(inside.map(({ name }) => name)).toEqual(["Ana Alba", "Zoe Zamora"]);
    });
});
