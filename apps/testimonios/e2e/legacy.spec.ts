import { type ChildProcess, spawn } from "node:child_process";
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test as base } from "@joinery/configs/playwright/utils/test";
import { VOLUME_PAGES } from "../layers/catalog/shared/constants";

const REDIRECTS = join(import.meta.dirname, "../public/_redirects");
const WRANGLER = join(import.meta.dirname, "../node_modules/.bin/wrangler");
const PREVIEW_PORT = 4480;

// One old URL per family of 0051's URL table, each to a page the e2e fakes serve
const MOVED: [from: string, to: string][] = [
    ["/obra/crisi-i-perspectiva/", "/crisi-i-perspectiva/"],
    ["/obra/crisi-i-perspectiva", "/crisi-i-perspectiva/"],
    ["/volumen/crisi-i-perspectiva/", "/crisi-i-perspectiva/"],
    ["/volumen/proleg/", "/prologos/"],
    ["/volumen/destacada/", "/"],
    ["/agradecimiento/mariano-rajoy-brey/", "/reconocimientos/#mariano-rajoy-brey"],
    ["/agradecimiento/mariano-rajoy-brey", "/reconocimientos/#mariano-rajoy-brey"],
    ["/reconocimientos/2/", "/reconocimientos/"],
    ["/category/obra/", "/"],
    ["/feed/", "/"],
    ["/comments/feed/", "/"],
    ["/sitemap_index.xml", "/sitemap.xml"],
    ["/entrevista-sitemap6.xml", "/sitemap.xml"],
];

// Pages the e2e fakes leave out, so only the redirect is checked
const MOVED_TO_UNFAKED: [from: string, to: string][] = [
    ["/obra/biografies-emprenedores/", "/biografies-emprenedores-1/"],
    ["/obra/biografies-emprenedores-1/", "/biografies-emprenedores-1/"],
    ["/test/", "/biografies-emprenedores-2/"],
    ...Object.entries(VOLUME_PAGES).flatMap(([page, terms]) =>
        terms.map((term): [string, string] => [`/volumen/${term}/`, `/${page}/`]),
    ),
];

const SERVED = [
    "/",
    "/crisi-i-perspectiva/",
    "/obra/la-web-de-dios/",
    "/entrevista/antoni-daura-i-jorba/",
    "/prologo/antoni-canete-prologo/",
    "/reconocimientos/",
    "/reconocimientos/_payload.json",
    "/aviso-legal/",
    "/sitemap.xml",
];

// Cloudflare's own matcher, through `wrangler pages dev`, since `_redirects` is read only there
const test = base.extend<object, { preview: string }>({
    preview: [
        async ({}, use, { workerIndex }) => {
            const root = mkdtempSync(join(tmpdir(), "testimonios-redirects-"));
            copyFileSync(REDIRECTS, join(root, "_redirects"));
            writeFileSync(join(root, "index.html"), "<!doctype html>");
            const port = PREVIEW_PORT + workerIndex;
            const origin = `http://127.0.0.1:${port}`;

            const server: ChildProcess = spawn(
                WRANGLER,
                [
                    ...["pages", "dev", root, "--ip", "127.0.0.1", "--port", `${port}`],
                    ...["--persist-to", join(root, "state"), "--inspector-port", `${port + 100}`],
                ],
                { env: { ...process.env, WRANGLER_SEND_METRICS: "false" }, stdio: "ignore" },
            );

            await expect
                .poll(
                    () =>
                        fetch(origin).then(
                            (response) => response.status,
                            () => 0,
                        ),
                    {
                        timeout: 60_000,
                    },
                )
                .toBe(200);

            await use(origin);

            server.kill();
            rmSync(root, { recursive: true, force: true });
        },
        { scope: "worker", timeout: 90_000 },
    ],
});

for (const [from, to] of MOVED) {
    test(
        `moves ${from} permanently to ${to}, which the site answers`,
        { tag: "@any-width" },
        async ({ request, preview, baseURL }) => {
            const response = await request.get(`${preview}${from}`, { maxRedirects: 0 });

            expect(response.status()).toBe(301);
            expect(response.headers().location).toBe(to);

            const target = await request.get(new URL(to, baseURL).href);
            expect(target.status()).toBe(200);
        },
    );
}

test(
    "moves every volume's old archive and copy permanently to its volume page",
    { tag: "@any-width" },
    async ({ request, preview }) => {
        for (const [from, to] of MOVED_TO_UNFAKED) {
            const response = await request.get(`${preview}${from}`, { maxRedirects: 0 });

            expect([from, response.status(), response.headers().location]).toEqual([from, 301, to]);
        }
    },
);

test(
    "leaves every path the site serves itself without a redirect",
    { tag: "@any-width" },
    async ({ request, preview }) => {
        for (const path of SERVED) {
            const response = await request.get(`${preview}${path}`, { maxRedirects: 0 });

            expect([path, response.headers().location]).toEqual([path, undefined]);
        }
    },
);
