import { describe, expect, it, vi } from "vitest";
import ContentProvider from "./ContentProvider";
import type { HttpClient } from "./HttpClient";
import { MisconfiguredVendorError } from "#core/domain/errors";

const get = vi.fn();
const http: HttpClient = { get };

class StubProvider extends ContentProvider<{ problems: string[] }> {
    protected override configProblems(): string[] {
        return this.options.problems;
    }

    public fetch(url: string): Promise<unknown> {
        return this.http.get(url);
    }
}

class BareProvider extends ContentProvider {}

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
