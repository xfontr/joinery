import { type ChildProcess, spawn } from "node:child_process";
import { copyFileSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, parse } from "node:path";
import { expect, test as base } from "@joinery/configs/playwright/utils/test";

const REDIRECTS = join(import.meta.dirname, "../public/_redirects");
const POSTS = join(import.meta.dirname, "../content/posts");
const WRANGLER = join(import.meta.dirname, "../node_modules/.bin/wrangler");
const PREVIEW_PORT = 4360;
const UPLOAD = "2020/05/huevos.jpg";

const MOVED: [from: string, to: string][] = [
    ["/servicios/", "/terapias/"],
    ["/servicios", "/terapias/"],
    ["/libro-cancer/", "/terapias/#tema-cancer"],
    ["/testarea/", "/"],
    ["/blog/", "/publicaciones/"],
    ["/blog/page/1/", "/publicaciones/"],
    ["/blog/page/2/", "/publicaciones/pagina/2/"],
    ["/category/uncategorized/", "/publicaciones/"],
    ["/author/marina-roustan/", "/publicaciones/"],
    ["/feed/", "/feed.xml"],
    ["/feed", "/feed.xml"],
    ["/metodo-gafa/feed/", "/publicaciones/"],
    ["/comments/feed/", "/publicaciones/"],
    [`/wp-content/uploads/${UPLOAD}`, `/media/${UPLOAD}`],
];

const SERVED = [
    "/",
    "/terapias/",
    "/sobre-mi/",
    "/publicaciones/",
    "/publicaciones/pagina/2/",
    "/contacto/",
    "/aviso-legal/",
    "/privacidad/",
    ...readdirSync(POSTS).map((file) => `/${parse(file).name}/`),
];

// Cloudflare's own matcher, through `wrangler pages dev`, since `_redirects` is read only there
const test = base.extend<object, { preview: string }>({
    preview: [
        async ({}, use, { workerIndex }) => {
            const root = mkdtempSync(join(tmpdir(), "marina-redirects-"));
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
    "leaves every path the site serves itself without a redirect",
    { tag: "@any-width" },
    async ({ request, preview }) => {
        for (const path of SERVED) {
            const response = await request.get(`${preview}${path}`, { maxRedirects: 0 });

            expect([path, response.headers().location]).toEqual([path, undefined]);
        }
    },
);
