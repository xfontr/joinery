import { stubNitro } from "@joinery/configs/vitest/utils/nitro";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LawArticle } from "#layers/articles/server/mappers/lawArticle";

const XML =
    '<bloque><version fecha_vigencia="18890816"><p class="articulo">Artículo 1902.</p><p class="parrafo">El que causa daño.</p></version></bloque>';

const read = vi.hoisted(() => vi.fn());

stubNitro();
vi.stubGlobal(
    "getRouterParam",
    (event: { params: Record<string, string> }, name: string) => event.params[name],
);
vi.mock("#layers/articles/server/adapters/boe", () => ({ readLawArticle: read }));

const handler = (await import("./[article].get")).default as unknown as (
    event: unknown,
) => Promise<LawArticle>;

const get = (law: string, article: string) => handler({ params: { law, article } });

beforeEach(() => {
    vi.clearAllMocks();
    read.mockResolvedValue(XML);
});

describe("GET /api/laws/:law/:article", () => {
    it("names the law and links its source beside the text", async () => {
        await expect(get("BOE-A-1889-4763", "art1902")).resolves.toMatchObject({
            law: "Código Civil",
            paragraphs: ["El que causa daño."],
            url: "https://www.boe.es/buscar/act.php?id=BOE-A-1889-4763#art1902",
        });
    });

    it.each([
        ["a law the site doesn't cite", "BOE-A-1999-1", "a1"],
        ["an article that isn't a BOE anchor", "BOE-A-1889-4763", "../../otra"],
    ])(
        "refuses %s, so the route can't be used to reach the rest of BOE",
        async (_, law, article) => {
            await expect(get(law, article)).rejects.toMatchObject({ statusCode: 404 });
            expect(read).not.toHaveBeenCalled();
        },
    );
});
