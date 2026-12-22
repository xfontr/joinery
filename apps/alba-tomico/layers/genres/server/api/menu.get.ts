import { GENRES } from "#layers/genres/shared/constants";
import type { GenreName } from "#layers/genres/shared/types/GenreName";
import type { MenuPhotos } from "#layers/genres/shared/types/MenuPhotos";
import { toGenre } from "#layers/genres/server/mappers/genre";
import { toPhotos } from "#layers/genres/server/mappers/photo";

/** Only the photos the menu's carousels show, so no page carries every genre to render its menu. */
export default defineEventHandler(async (event): Promise<MenuPhotos> => {
    const content = useContent(event);

    const carousel = async (name: GenreName) =>
        [
            name,
            scatterItems(toGenre(name, await content.getGallery(name))).map(({ photo }) => photo),
        ] as const;

    const carousels = Promise.all(GENRES.map(carousel));
    const [home, genres] = await Promise.all([content.getGallery("home"), carousels]);

    return {
        home: toPhotos(home.photos),
        ...(Object.fromEntries(genres) as Omit<MenuPhotos, "home">),
    };
});
