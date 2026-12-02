import type { Page, Query, Term, TermResource } from "#core/domain/content";

export interface TermReader {
    listTerms(resource: TermResource, query?: Query): Promise<Page<Term>>;
    getTerm(resource: TermResource, slug: string): Promise<Term>;
}

export const isTermReader = (provider: object): provider is TermReader =>
    typeof (provider as Partial<TermReader>).listTerms === "function" &&
    typeof (provider as Partial<TermReader>).getTerm === "function";
