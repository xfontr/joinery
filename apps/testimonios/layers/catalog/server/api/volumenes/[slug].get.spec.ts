import { fakeEntry } from "@joinery/content/testing";
import { stubNitro } from "@joinery/configs/vitest/utils/nitro";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Libro } from "#layers/catalog/shared/types/Libro";
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";

const nitro = vi.hoisted(() => ({
    getEntry: vi.fn(),
    getVolumeProtagonists: vi.fn(),
    params: {} as Record<string, string>,
}));

stubNitro();
vi.stubGlobal("defineCachedFunction", (fn: unknown) => fn);
vi.stubGlobal("useRuntimeConfig", () => ({ catalog: { cache: {} } }));
vi.stubGlobal("getRouterParam", (_event: unknown, name: string) => nitro.params[name]);
vi.stubGlobal("useContent", () => ({ getEntry: nitro.getEntry }));
vi.mock("#layers/catalog/server/services/catalogIndex", async (original) => ({
    ...(await original()),
    getVolumeProtagonists: nitro.getVolumeProtagonists,
}));

const handler = (await import("./[slug].get")).default as unknown as (
    event: unknown,
) => Promise<Libro>;

const summary = (name: string, kind: string): TestimonioSummary =>
    ({
        kind,
        name,
        slug: name,
        path: `/${kind}/${name}/`,
        volumes: [],
    }) as TestimonioSummary;

beforeEach(() => {
    vi.clearAllMocks();
    nitro.params = { slug: "biografies-rellevants" };
    nitro.getEntry.mockResolvedValue(
        fakeEntry({ slug: "biografies-rellevants", title: "TH, VOL. 7. Biografies rellevants" }),
    );
    nitro.getVolumeProtagonists.mockResolvedValue([
        summary("Ana", "prologo"),
        summary("Zoe", "entrevista"),
    ]);
});

describe("GET /api/volumenes/:slug", () => {
    it("lists the protagonists of the volume asked for", async () => {
        const libro = await handler({});

        expect(nitro.getVolumeProtagonists).toHaveBeenCalledWith({}, "biografies-rellevants");
        expect(libro.protagonists.map(({ name }) => name)).toEqual(["Ana", "Zoe"]);
    });

    it("reads the volume's page, whose slug differs from its term's", async () => {
        expect(await handler({})).toMatchObject({ path: "/biografies-rellevants/", number: "7" });
        expect(nitro.getEntry).toHaveBeenCalledWith("pages", "biografies-rellevants");
    });

    it("404s a page that isn't a volume, without asking WordPress", async () => {
        nitro.params.slug = "aviso-legal";

        await expect(handler({})).rejects.toMatchObject({ statusCode: 404 });
        expect(nitro.getEntry).not.toHaveBeenCalled();
    });
});
