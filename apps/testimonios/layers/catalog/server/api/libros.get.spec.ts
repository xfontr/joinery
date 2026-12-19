import { fakeEntry } from "@joinery/content/testing";
import { stubNitro } from "@joinery/configs/vitest/utils/nitro";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Libro } from "#layers/catalog/shared/types/Libro";

const nitro = vi.hoisted(() => ({ listEntries: vi.fn() }));

stubNitro();
vi.stubGlobal("defineCachedFunction", (fn: unknown) => fn);
vi.stubGlobal("useRuntimeConfig", () => ({ catalog: { cache: {} } }));
vi.stubGlobal("useContent", () => ({ listEntries: nitro.listEntries }));

const handler = (await import("./libros.get")).default as unknown as (
    event: unknown,
) => Promise<Libro[]>;

const ENTRIES: Record<string, ReturnType<typeof fakeEntry>[]> = {
    pages: [
        fakeEntry({ slug: "crisi-i-perspectiva", title: "TH, VOL. 6. Crisi i Perspectiva" }),
        fakeEntry({ slug: "aviso-legal", title: "Aviso legal" }),
        fakeEntry({ slug: "la-transicion-politica-espanola", title: "TH, VOL. 1. La transición" }),
    ],
    obra: [
        fakeEntry({ slug: "crisi-i-perspectiva", title: "TH, VOL. 6. Crisi i Perspectiva" }),
        fakeEntry({ slug: "la-web-de-dios", title: "La web de Dios" }),
    ],
};

beforeEach(() => {
    nitro.listEntries.mockImplementation((resource: string) =>
        Promise.resolve({ items: ENTRIES[resource] ?? [], totalPages: 1 }),
    );
});

describe("GET /api/libros", () => {
    it("lists the volumes in collection order, then the other titles, each at its own page", async () => {
        const paths = (await handler({})).map(({ path }) => path);

        expect(paths).toEqual([
            "/la-transicion-politica-espanola/",
            "/crisi-i-perspectiva/",
            "/obra/la-web-de-dios/",
        ]);
    });
});
