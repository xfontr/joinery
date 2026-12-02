import { MisconfiguredVendorError } from "#core/domain/errors";
import type { Vendor } from "#core/domain/vendor";
import type { HttpClient } from "#core/ports/HttpClient";

/** A configured vendor; what it can read is the reader ports its subclass implements. */
abstract class ContentProvider<T extends object = object> implements Vendor<T> {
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

    protected configProblems(): string[] {
        return [];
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
