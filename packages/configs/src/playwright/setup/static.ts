import { createServer, type Server } from "node:http";
import { fileURLToPath } from "node:url";
import handler from "serve-handler";
import { recordServerConsole } from "./server.ts";

interface StaticSite {
    /** The built site, `new URL("../.output/public", import.meta.url)`. */
    dir: URL;
    /** The path the deploy serves the build under; any other path redirects to it. */
    base?: string;
    trailingSlash: boolean;
}

/**
 * Serves a prerendered build on `PORT` as Cloudflare Pages does: clean URLs, `404.html` for a miss,
 * no directory listing. Records the console, from a `node --import` preload.
 */
export const serveStatic = ({ dir, base = "/", trailingSlash }: StaticSite): Server => {
    recordServerConsole();

    const options = {
        public: fileURLToPath(dir),
        cleanUrls: true,
        trailingSlash,
        directoryListing: false,
    };

    return createServer((request, response) => {
        const url = request.url ?? "/";

        if (!url.startsWith(base)) {
            response.writeHead(302, { location: base }).end();

            return;
        }

        request.url = url.slice(base.length - 1);
        void handler(request, response, options);
    }).listen(Number(process.env.PORT));
};
