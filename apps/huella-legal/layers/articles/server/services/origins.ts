import type { H3Event } from "h3";
import type { Origins } from "#layers/articles/server/mappers/articleBody";

export const readOrigins = (event: H3Event): Origins => {
    const {
        content: { vendor },
        public: { site },
    } = useRuntimeConfig(event);

    return { siteUrl: site.url, wordpressUrl: vendor.baseURL };
};
