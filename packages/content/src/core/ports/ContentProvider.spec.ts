import { describe, expect, it, vi } from "vitest";
import ContentProvider from "./ContentProvider";
import type { HttpClient } from "./HttpClient";
import { MisconfiguredVendorError, UndefinedResourceError } from "#core/domain/errors";

const get = vi.fn();
const http: HttpClient = { get };

class StubProvider extends ContentProvider<{ problems: string[] }> {
    readonly resources = [];

    protected override configProblems(): string[] {
        return this.options.problems;
    }

    public fetch(url: string): Promise<unknown> {
        return this.http.get(url);
    }
}

class BareProvider extends ContentProvider {
    readonly resources = ["galleries"] as const;
}

const BASE_URL = "https://cms.test/";

const build = (problems: string[] = [], baseURL = BASE_URL) =>
    new StubProvider({ baseURL, options: { problems } }, http);

describe("ContentProvider", () => {
    it("exposes the vendor config to its subclasses and to the registry", () => {
        const provider = build();

        expect(provider.baseURL).toBe(BASE_URL);
        expect(provider.options).toEqual({ problems: [] });
    });

    it("exposes empty options rather than none, for the vendor that has none", () => {
        expect(new BareProvider({ baseURL: BASE_URL }, http).options).toEqual({});
    });

    it("holds the injected transport, so a provider cannot exist unable to fetch", async () => {
        await build().fetch("/wp-json");

        expect(get).toHaveBeenCalledWith("/wp-json");
    });

    describe("a read the vendor does not override", () => {
        const bare = () => new BareProvider({ baseURL: BASE_URL }, http);

        it.each([
            ["posts", () => bare().listEntries("posts")],
            ["pages", () => bare().getEntry("pages", "about")],
            ["tags", () => bare().listTerms("tags")],
            ["categories", () => bare().getTerm("categories", "news")],
        ])("404s %s, naming what the vendor does hold, without a request", async (_, read) => {
            await expect(read()).rejects.toThrow(UndefinedResourceError);
            await expect(read()).rejects.toThrow(/Available: galleries/);
            expect(get).not.toHaveBeenCalled();
        });

        it("404s a gallery the same way for a vendor that holds none", async () => {
            const stub = build();

            await expect(stub.getGallery("work")).rejects.toThrow(/"galleries" does not exist/);
        });
    });

    describe("when the vendor config cannot work", () => {
        it.each(["", "   ", "cms.test", "/blog"])(
            "refuses to exist with %o as its base URL, whatever the vendor",
            (baseURL) => {
                const bare = () => new BareProvider({ baseURL, options: {} }, http);

                expect(bare).toThrow(MisconfiguredVendorError);
                expect(bare).toThrow(/baseURL is not an absolute URL/);
            },
        );

        it("refuses to exist, naming the provider that cannot be built", () => {
            expect(() => build(["options.token is empty"])).toThrow(MisconfiguredVendorError);
            expect(() => build(["options.token is empty"])).toThrow(
                /StubProvider is misconfigured/,
            );
        });

        it("reports every problem at once, the shared ones and the vendor's own", () => {
            expect(() => build(["options.token is empty"], "")).toThrow(
                /baseURL is not an absolute URL, options.token is empty/,
            );
        });

        it("reports as an internal error, since the deployment is at fault rather than the vendor", () => {
            expect(() => build(["options.token is empty"])).toThrow(
                expect.objectContaining({ statusCode: 500 }) as Error,
            );
        });

        // The base constructor runs the check, so an override may only read `options` — pinned here
        // because the type system cannot enforce it and the next vendor will meet it
        it("validates before a subclass's own field initialisers have run", () => {
            class EagerProvider extends StubProvider {
                private readonly derived = "set";

                protected override configProblems(): string[] {
                    return this.derived ? [] : ["derived is unset"];
                }
            }

            expect(
                () => new EagerProvider({ baseURL: BASE_URL, options: { problems: [] } }, http),
            ).toThrow(/derived is unset/);
        });
    });
});
