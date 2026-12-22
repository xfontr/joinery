import type { Ref } from "vue";
import { JOURNAL } from "#layers/articles/shared/constants";

/** The `citation_*` tags and the `ScholarlyArticle` graph, from an article that has loaded. */
export const useScholarlyMeta = (article: Ref<Article | undefined>) => {
    const router = useRouter();

    useHead({
        meta: () =>
            article.value
                ? toCitationMeta(article.value, JOURNAL).map((tag, index) => ({
                      ...tag,
                      key: `citation-${index}`,
                      // Without it, hydration keeps the server's tags and adds a second set beside them
                      "data-hid": `citation-${index}`,
                  }))
                : [],
    });

    useSchemaOrg(
        computed(() => {
            if (!article.value) return [];

            const { title, excerpt, image, publishedAt, updatedAt, authors, permalink } =
                article.value;

            const periodical = new URL("/#periodical", permalink).href;

            return [
                { "@type": "Periodical", "@id": periodical, ...JOURNAL },
                defineArticle({
                    "@type": "ScholarlyArticle",
                    headline: title,
                    description: excerpt,
                    image: image?.url,
                    datePublished: publishedAt,
                    dateModified: updatedAt,
                    isPartOf: { "@id": periodical },
                    author: authors.map(({ name, slug }) =>
                        definePerson({
                            name,
                            url: new URL(
                                router.resolve({ name: "author", params: { slug } }).href,
                                permalink,
                            ).href,
                        }),
                    ),
                }),
            ];
        }),
    );
};
