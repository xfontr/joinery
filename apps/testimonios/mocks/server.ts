import { readFileSync } from "node:fs";
import { wordpressHandlers, type WordpressContent } from "@joinery/content/testing";
import { http, HttpResponse, passthrough } from "msw";
import { setupServer } from "msw/node";

const content = JSON.parse(
    readFileSync(new URL("./content.json", import.meta.url), "utf8"),
) as WordpressContent;

setupServer(
    ...wordpressHandlers(process.env.NUXT_CONTENT_VENDOR_BASE_URL ?? "", content),
    // The portraits and covers stay on the live host, where the image module reads them to resize
    http.get(/^https:\/\/www\.testimoniosparalahistoria\.com\/wp-content\/uploads\//, () =>
        passthrough(),
    ),
    // Fails the request as a network error, so a stray call to the live site never reaches it
    http.all(/^https?:\/\/([^/]+\.)?testimoniosparalahistoria\.com\//, () => HttpResponse.error()),
).listen({ onUnhandledFrame: "bypass" });
