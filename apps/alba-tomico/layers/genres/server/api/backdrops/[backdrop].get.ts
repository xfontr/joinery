import { mockBackdrop } from "../../adapters/mock";

export default defineEventHandler((event) => {
    const photos = mockBackdrop(getRouterParam(event, "backdrop") ?? "");

    if (!photos) throw createError({ status: 404 });

    return photos;
});
