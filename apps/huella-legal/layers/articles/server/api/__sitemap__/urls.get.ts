import { getArticleIndex } from "#layers/articles/server/services/articleIndex";
import { toSubjects } from "#layers/articles/server/mappers/articleListing";

export default defineSitemapEventHandler(async (event) => {
    const {
        public: { pageSlugs },
    } = useRuntimeConfig(event);

    const content = useContent(event);
    const pageReads = Promise.allSettled(pageSlugs.map((slug) => content.getEntry("pages", slug)));
    const [articles, settledPages] = await Promise.all([getArticleIndex(event), pageReads]);

    const pages = settledPages
        .filter((read) => read.status === "fulfilled")
        .map((read) => read.value);

    const authorSlugs = new Set(articles.flatMap(({ authors }) => authors.map(({ slug }) => slug)));

    return [
        ...articles
            .filter(({ noindex }) => !noindex)
            .map(({ slug, updatedAt, publishedAt }) => ({
                loc: `/${slug}/`,
                lastmod: updatedAt ?? publishedAt,
            })),
        ...pages
            .filter(({ seo }) => !seo?.noindex)
            .map(({ slug, updatedAt }) => ({ loc: `/${slug}/`, lastmod: updatedAt })),
        // Only subjects with a listed article, as /areas/ itself links
        ...toSubjects(articles).map(({ value }) => ({ loc: `/areas/${value.slug}/` })),
        ...[...authorSlugs].map((slug) => ({ loc: `/colaboradores/${slug}/` })),
    ];
});

defineRouteMeta({
    openAPI: {
        tags: ["SEO"],
        summary: "The content URLs the sitemap lists beside the app's own pages",
    },
});
