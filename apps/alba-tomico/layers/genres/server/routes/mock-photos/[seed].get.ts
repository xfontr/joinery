const GREYS = ["#1c1c1c", "#2e2e2e", "#454545", "#5c5c5c", "#767676", "#8f8f8f"];

/** A flat grey placeholder at the size a mock photo declares, so dev and e2e reach no image host. */
export default defineEventHandler((event) => {
    const seed = getRouterParam(event, "seed") ?? "";
    const { w = "1200", h = "1600" } = getQuery<{ w?: string; h?: string }>(event);
    const grey =
        GREYS[[...seed].reduce((sum, char) => sum + char.codePointAt(0)!, 0) % GREYS.length];

    setResponseHeader(event, "Content-Type", "image/svg+xml");
    setResponseHeader(event, "Cache-Control", "public, max-age=31536000, immutable");

    return `<svg xmlns="http://www.w3.org/2000/svg" width="${Number(w)}" height="${Number(h)}"><rect width="100%" height="100%" fill="${grey}"/></svg>`;
});
