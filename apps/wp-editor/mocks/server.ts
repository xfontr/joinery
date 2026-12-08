import { cpSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { setupServer } from "msw/node";
import { wordpressHandlers } from "./wordpress.ts";

const BASE_URL = "http://localhost/wordpress";
const STATE = resolve(import.meta.dirname, "../.data/mocks");
const POSTS = resolve(STATE, "wordpress.json");

// Overwritten rather than defaulted, so a real `.env` can never point dev at the live site or store.
process.env.NUXT_WORDPRESS_BASE_URL = BASE_URL;
process.env.NUXT_WORDPRESS_USERNAME = "dev";
process.env.NUXT_WORDPRESS_APPLICATION_PASSWORD = "dev";
process.env.NUXT_EDITOR_STORE = resolve(STATE, "store");

// Both the dev process and its Nitro worker load this file; only the first copy lands.
if (!existsSync(STATE)) {
    cpSync(resolve(import.meta.dirname, "store"), resolve(STATE, "store"), { recursive: true });
    cpSync(resolve(import.meta.dirname, "wordpress.json"), POSTS);
}

setupServer(...wordpressHandlers(BASE_URL, POSTS)).listen({
    onUnhandledFrame: ({ frame, defaults }) => {
        if (frame.protocol !== "http") return;

        const { request } = frame.data as { request: Request };
        const url = new URL(request.url);

        if (url.hostname.endsWith("huellalegal.com") || url.href.startsWith(BASE_URL)) {
            defaults.error();
        }
    },
});
