const LOOPBACK = new Set(["localhost", "127.0.0.1", "[::1]"]);

const hostname = (host: string) => host.replace(/:\d+$/, "");

/** Refuses a request another site's page sends through the owner's browser, since the API writes to live WordPress. */
export default defineEventHandler((event) => {
    const host = getRequestHeader(event, "host") ?? "";

    // A rebound DNS name reaches this server with its own name as Host.
    if (!LOOPBACK.has(hostname(host))) {
        throw createError({
            statusCode: 403,
            statusMessage: "wp-editor only answers on localhost.",
        });
    }

    const origin = getRequestHeader(event, "origin");

    if (origin && origin !== "null" && new URL(origin).host === host) return;

    if (origin) {
        throw createError({ statusCode: 403, statusMessage: "Cross-origin requests are refused." });
    }
});
