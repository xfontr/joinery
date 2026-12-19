import type { H3Event } from "h3";

export const routeSlug = (event: H3Event): string =>
    getRouterParam(event, "slug", { decode: true }) ?? "";

export const getRoutePost = (event: H3Event) =>
    useContent(event).getEntry("posts", routeSlug(event));
