import { fakeEntry } from "@joinery/content/testing";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";

const nitro = vi.hoisted(() => ({ listEntries: vi.fn() }));

vi.stubGlobal("defineCachedFunction", (fn: unknown) => fn);
vi.stubGlobal("useRuntimeConfig", () => ({ catalog: { cache: { maxAge: 300, swr: false } } }));
vi.stubGlobal("useContent", () => ({ listEntries: nitro.listEntries }));

const { getTestimonioIndex, readNewestEntries } = (await import("./catalogIndex")) as unknown as {
    getTestimonioIndex: (event: unknown, kind: string) => Promise<TestimonioSummary[]>;
    readNewestEntries: (event: unknown, kind: string, count: number) => Promise<unknown[]>;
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

describe("readNewestEntries", () => {
    it("reads only the first page of a kind, not the whole index the A–Z list needs", async () => {
        nitro.listEntries.mockResolvedValueOnce({ items: [ZAPATA], totalPages: 116 });

        const entries = await readNewestEntries({}, "entrevista", 20);

        expect(nitro.listEntries.mock.calls).toEqual([["entrevista", { perPage: 20 }]]);
        expect(entries).toEqual([ZAPATA]);
    });
});
