import { describe, expect, it, vi } from "vitest";

interface HeaderEvent {
    headers: Record<string, string>;
}

vi.stubGlobal("defineEventHandler", (handler: unknown) => handler);
vi.stubGlobal("getRequestHeader", (event: HeaderEvent, name: string) => event.headers[name]);
vi.stubGlobal("createError", ({ statusCode }: { statusCode: number }) =>
    Object.assign(new Error(String(statusCode)), { statusCode }),
);

const sameOrigin = (await import("./sameOrigin.ts")).default as unknown as (
    event: HeaderEvent,
) => void;

const request = (headers: Record<string, string>) => () => sameOrigin({ headers });

describe("sameOrigin", () => {
    it("lets the review page's own requests through", () => {
        expect(request({ host: "localhost:3100", origin: "http://localhost:3100" })).not.toThrow();
    });

    it("lets a client that sends no Origin through, as the CLI and curl do", () => {
        expect(request({ host: "127.0.0.1:3100" })).not.toThrow();
    });

    it("refuses a write another site's page sends through the browser", () => {
        expect(request({ host: "localhost:3100", origin: "https://evil.example" })).toThrow("403");
    });

    it("refuses a sandboxed frame, whose Origin is null", () => {
        expect(request({ host: "localhost:3100", origin: "null" })).toThrow("403");
    });

    it("refuses a rebound DNS name that reaches the server with its own Host", () => {
        expect(request({ host: "evil.example:3100", origin: "http://evil.example:3100" })).toThrow(
            "403",
        );
    });
});
