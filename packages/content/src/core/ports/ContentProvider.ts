import type {
    Entry,
    EntryQuery,
    EntryResource,
    Gallery,
    Page,
    Query,
    Resource,
    Term,
    TermResource,
} from "#core/domain/content";
import { MisconfiguredVendorError, UndefinedResourceError } from "#core/domain/errors";
import type { Vendor } from "#core/domain/vendor";
import type { HttpClient } from "#core/ports/HttpClient";

/** A configured vendor; it overrides the reads for the resources it lists, and the rest 404. */
abstract class ContentProvider<T extends object = object> implements Vendor<T> {
    abstract readonly resources: readonly Resource[];

    readonly baseURL: string;
    readonly options: T;

    constructor(
        { baseURL, options = {} as T }: Omit<Vendor<T>, "options"> & { options?: T },
        protected readonly http: HttpClient,
    ) {
        this.baseURL = baseURL;
        this.options = options;

        this.assertConfigured();
    }

    /* eslint-disable @typescript-eslint/no-unused-vars -- the signatures the overrides fill in */
    public listEntries(resource: EntryResource, query?: EntryQuery): Promise<Page<Entry>> {
        return this.unsupported(resource);
    }

    public getEntry(resource: EntryResource, slug: string): Promise<Entry> {
        return this.unsupported(resource);
    }

    public listTerms(resource: TermResource, query?: Query): Promise<Page<Term>> {
        return this.unsupported(resource);
    }

    public getTerm(resource: TermResource, slug: string): Promise<Term> {
        return this.unsupported(resource);
    }

    public getGallery(slug: string): Promise<Gallery> {
        return this.unsupported("galleries");
    }
    /* eslint-enable @typescript-eslint/no-unused-vars */

    protected configProblems(): string[] {
        return [];
    }

    private unsupported(resource: Resource): Promise<never> {
        return Promise.reject(new UndefinedResourceError(resource, this.resources));
    }

    private assertConfigured(): void {
        const problems = [
            !URL.canParse(this.baseURL) ? "baseURL is not an absolute URL" : "",
            ...this.configProblems(),
        ].filter(Boolean);

        if (problems.length) throw new MisconfiguredVendorError(this.constructor.name, problems);
    }
}

export default ContentProvider;
