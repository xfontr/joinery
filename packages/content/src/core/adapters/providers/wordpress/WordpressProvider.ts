import type {
    Entry,
    EntryQuery,
    EntryResource,
    Page,
    Query,
    Term,
    TermResource,
} from "#core/domain/content";
import { ENTRY_RESOURCES, TERM_RESOURCES } from "#core/domain/content";
import { NotFoundError, PageNotFoundError, UpstreamError } from "#core/domain/errors";
import ContentProvider from "#core/ports/ContentProvider";
import type {
    WordpressEntry,
    WordpressTerm,
} from "#core/adapters/providers/wordpress/WordpressApi";
import { API_PATH } from "#core/adapters/providers/wordpress/WordpressApi";
import {
    toEntry,
    toPage,
    toTerm,
    toWordpressQuery,
} from "#core/adapters/providers/wordpress/WordpressMappers";

const isPastLastPage = (cause: unknown): boolean =>
    cause instanceof UpstreamError &&
    (cause.body as { code?: unknown } | undefined)?.code === "rest_post_invalid_page_number";

const rethrowPastLastPage =
    (resource: string, page: number) =>
    (cause: unknown): never => {
        throw isPastLastPage(cause) ? new PageNotFoundError(resource, page) : cause;
    };

const decoded = (slug: string): string => {
    try {
        return decodeURIComponent(slug);
    } catch {
        return slug;
    }
};

// WordPress has no single-document endpoint, so one is a one-item list filtered by slug. It also
// splits that filter on commas and lowercases it, so "FOO" or "foo,x" would match post "foo".
const onlyItem = <T extends { slug: string }>(
    { items: [item] }: Page<T>,
    resource: string,
    slug: string,
): T => {
    if (!item || decoded(item.slug) !== decoded(slug)) throw new NotFoundError(resource, slug);

    return item;
};

class WordpressProvider extends ContentProvider {
    readonly resources = [...ENTRY_RESOURCES, ...TERM_RESOURCES];

    public override async listEntries(
        resource: EntryResource,
        query?: EntryQuery,
    ): Promise<Page<Entry>> {
        const response = await this.http
            .get<WordpressEntry[]>(`${API_PATH}/${resource}`, {
                query: {
                    ...toWordpressQuery(query),
                    ...(query?.term ? { [query.term.resource]: query.term.id } : {}),
                    author: query?.author,
                    _embed: "wp:featuredmedia,wp:term,author",
                },
            })
            .catch(rethrowPastLastPage(resource, query?.page ?? 1));

        return toPage(response, query, toEntry);
    }

    public override async getEntry(resource: EntryResource, slug: string): Promise<Entry> {
        return onlyItem(await this.listEntries(resource, { slug, perPage: 1 }), resource, slug);
    }

    public override async listTerms(resource: TermResource, query?: Query): Promise<Page<Term>> {
        const response = await this.http.get<WordpressTerm[]>(`${API_PATH}/${resource}`, {
            query: toWordpressQuery(query),
        });

        return toPage(response, query, (term) => toTerm(term, resource));
    }

    public override async getTerm(resource: TermResource, slug: string): Promise<Term> {
        return onlyItem(await this.listTerms(resource, { slug, perPage: 1 }), resource, slug);
    }
}

export default WordpressProvider;
