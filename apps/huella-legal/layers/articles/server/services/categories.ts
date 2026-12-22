import { MAX_PER_PAGE } from "@joinery/content";
import type { H3Event } from "h3";
import type { Category } from "#layers/articles/shared/types/Category";
import { toCategory } from "#layers/articles/server/mappers/articleSummary";
import { defineArticlesCache } from "#layers/articles/server/utils/defineArticlesCache";
import { readAllPages } from "#layers/articles/server/utils/readAllPages";

export const getCategories = defineArticlesCache(
    "categories",
    async (event: H3Event): Promise<Category[]> => {
        const content = useContent(event);

        const terms = await readAllPages((page) =>
            content.listTerms("categories", { page, perPage: MAX_PER_PAGE }),
        );

        return terms.map(toCategory);
    },
    () => "categories",
);
