import type { Photo } from "../../../shared/types/Photo";
import { toPhoto } from "../../mappers/photo";

export default defineEventHandler(async (event): Promise<Photo[]> => {
    const name = getRouterParam(event, "backdrop") ?? "";

    if (!isBackdrop(name)) throw createError({ status: 404 });

    const { photos } = await useContent(event).getGallery(name);

    return photos.map(toPhoto);
});
