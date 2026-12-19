import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { SERVER_CONSOLE_ENV } from "./server.ts";
import { serveStatic } from "./static.ts";

let dir: string;
let close: () => void = () => undefined;

const start = (options: { base?: string; trailingSlash: boolean }): string => {
    const server = serveStatic({ dir: pathToFileURL(`${dir}/`), ...options });
    close = () => server.close();

    return `http://localhost:${(server.address() as AddressInfo).port}`;
};

beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "static-"));
    mkdirSync(join(dir, "about"));
    writeFileSync(join(dir, "about/index.html"), "about");
    writeFileSync(join(dir, "404.html"), "missing");
    process.env[SERVER_CONSOLE_ENV] = join(dir, "console.log");
    process.env.PORT = "0";
});

afterEach(() => close());

describe("serveStatic", () => {
    it("redirects a path outside the base to it, as the deploy that carries the build does", async () => {
        const origin = start({ base: "/portal/", trailingSlash: false });

        const response = await fetch(`${origin}/elsewhere`, { redirect: "manual" });

        expect([response.status, response.headers.get("location")]).toEqual([302, "/portal/"]);
    });

    it("serves a page beneath the base from the build's root", async () => {
        const origin = start({ base: "/portal/", trailingSlash: false });

        const response = await fetch(`${origin}/portal/about`);

        expect([response.status, await response.text()]).toEqual([200, "about"]);
    });

    it("answers a miss with the build's 404 page, not a directory listing", async () => {
        const origin = start({ trailingSlash: true });

        const response = await fetch(`${origin}/nowhere/`);

        expect([response.status, await response.text()]).toEqual([404, "missing"]);
    });
});
