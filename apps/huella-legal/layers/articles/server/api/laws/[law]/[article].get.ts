import type { LawArticle } from "#layers/articles/server/mappers/lawArticle";
import { readLawArticle } from "#layers/articles/server/adapters/boe";
import { toLawArticle } from "#layers/articles/server/mappers/lawArticle";
import { LAWS, toBoeUrl } from "#layers/articles/server/utils/laws";

export default defineEventHandler(async (event): Promise<LawArticle> => {
    const law = LAWS.find(({ boeId }) => boeId === getRouterParam(event, "law"));
    const anchor = getRouterParam(event, "article") ?? "";

    if (!law || !/^[a-z][a-z\d-]*$/.test(anchor))
        throw createError({ statusCode: 404, statusMessage: "Law article not found" });

    const article = toLawArticle(
        await readLawArticle(law.boeId, anchor),
        new Date().toISOString().slice(0, 10),
    );

    if (!article) throw createError({ statusCode: 404, statusMessage: "Law article not found" });

    return { ...article, law: law.title, url: toBoeUrl(law.boeId, anchor) };
});

defineRouteMeta({
    openAPI: {
        tags: ["Articles"],
        summary: "Read one article of a Spanish law as it stands today, from the BOE",
        responses: {
            200: { description: "OK" },
            404: { description: "The site doesn't cite this law, or it has no such article" },
            502: { description: "The BOE is unavailable" },
        },
    },
});
