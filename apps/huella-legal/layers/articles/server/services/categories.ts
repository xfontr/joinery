import { MAX_PER_PAGE } from "@joinery/content";
import type { H3Event } from "h3";
import type { Category } from "#layers/articles/shared/types/Category";
import { toCategory } from "#layers/articles/server/mappers/articleSummary";
import { readAllPages } from "#layers/articles/server/utils/readAllPages";

const { cache } = useRuntimeConfig().articles;

export const getCategories = defineCachedFunction(
    async (event: H3Event): Promise<Category[]> => {
        const content = useContent(event);
        const terms = await readAllPages((page) =>
            content.listTerms("categories", { page, perPage: MAX_PER_PAGE }),
        );

        return terms.map(toCategory);
    },
    {
        name: "categories",
        group: "articles",
        ...cache,
        getKey: () => "categories",
    },
);
