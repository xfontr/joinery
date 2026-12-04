import { setResponseHeader, type H3Error } from "h3";
import { defineNitroPlugin } from "nitropack/runtime";

export default defineNitroPlugin((nitroApp) => {
    nitroApp.hooks.hook("error", (error, { event, tags }) => {
        const { statusCode = 500, unhandled, fatal } = error as Partial<H3Error>;

        // Nitro's cache reports its own failures here too, sometimes after a stale response was sent
        if (!event || !(tags as string[] | undefined)?.includes("request")) return;
        if (statusCode < 500) return;

        setResponseHeader(event, "netlify-cdn-cache-control", "no-store");

        // Nitro already prints an unhandled or fatal error
        if (unhandled || fatal) return;

        // eslint-disable-next-line no-console -- a handled 5xx is otherwise invisible in the server log
        console.error(`[request error] [handled] [${event.method}] ${event.path}\n`, error);
    });
});
