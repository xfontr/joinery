import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";
import type { H3Event } from "h3";

type ErrorHook = (error: Error, context: { event?: H3Event; tags?: string[] }) => void;

const { setResponseHeader } = vi.hoisted(() => ({ setResponseHeader: vi.fn() }));

vi.mock("nitropack/runtime", () => ({ defineNitroPlugin: (plugin: unknown) => plugin }));
vi.mock("h3", () => ({ setResponseHeader }));

const plugin = (await import("./serverErrors")).default as unknown as (nitroApp: unknown) => void;

const EVENT = { method: "GET", path: "/api/articles/hola" } as H3Event;
const REQUEST = { event: EVENT, tags: ["request"] };

const start = (): ErrorHook => {
    let hook: ErrorHook | undefined;

    plugin({ hooks: { hook: (_name: string, fn: ErrorHook) => (hook = fn) } });

    return hook!;
};

const httpError = (fields: Record<string, unknown>, cause?: Error) =>
    Object.assign(new Error("Upstream request failed", { cause }), fields);

let consoleError: MockInstance<typeof console.error>;

beforeEach(() => {
    setResponseHeader.mockClear();
    consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
    consoleError.mockRestore();
});

describe("the server errors plugin", () => {
    it.each([500, 502, 503])("keeps a %i out of Netlify's cache", (statusCode) => {
        start()(httpError({ statusCode }), REQUEST);

        expect(setResponseHeader).toHaveBeenCalledExactlyOnceWith(
            EVENT,
            "netlify-cdn-cache-control",
            "no-store",
        );
    });

    it("treats an error with no status as a 500", () => {
        start()(new Error("boom"), REQUEST);

        expect(setResponseHeader).toHaveBeenCalledOnce();
        expect(consoleError).toHaveBeenCalledOnce();
    });

    it("logs a handled 5xx with the error that carries its cause", () => {
        const cause = new Error("connect ECONNREFUSED");
        const error = httpError({ statusCode: 502 }, cause);

        start()(error, REQUEST);

        expect(consoleError).toHaveBeenCalledOnce();
        expect(consoleError.mock.calls[0]?.[0]).toContain("[GET] /api/articles/hola");
        expect(consoleError.mock.calls[0]?.[1]).toBe(error);
        expect((consoleError.mock.calls[0]?.[1] as Error).cause).toBe(cause);
    });

    it("keeps a 404 out of the cache without logging it, so a post published later isn't hidden", () => {
        start()(httpError({ statusCode: 404 }), REQUEST);

        expect(setResponseHeader).toHaveBeenCalledWith(
            expect.anything(),
            "netlify-cdn-cache-control",
            "no-store",
        );
        expect(consoleError).not.toHaveBeenCalled();
    });

    it.each([400, 422])("lets a %i be cached and stays quiet about it", (statusCode) => {
        start()(httpError({ statusCode }), REQUEST);

        expect(setResponseHeader).not.toHaveBeenCalled();
        expect(consoleError).not.toHaveBeenCalled();
    });

    it.each([{ unhandled: true }, { fatal: true }])(
        "keeps %j out of the cache but leaves printing it to Nitro",
        (flags) => {
            start()(httpError({ statusCode: 500, ...flags }), REQUEST);

            expect(setResponseHeader).toHaveBeenCalledOnce();
            expect(consoleError).not.toHaveBeenCalled();
        },
    );

    it("leaves the response of a failed cache refresh alone, since it may already be sent", () => {
        start()(new Error("refresh failed"), { event: EVENT, tags: ["cache"] });

        expect(setResponseHeader).not.toHaveBeenCalled();
        expect(consoleError).not.toHaveBeenCalled();
    });

    it("leaves an error raised outside a request alone, since it has no response", () => {
        start()(httpError({ statusCode: 500 }), { tags: ["plugin"] });

        expect(setResponseHeader).not.toHaveBeenCalled();
    });
});
