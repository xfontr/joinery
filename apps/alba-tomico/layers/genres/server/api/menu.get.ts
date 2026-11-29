import { GENRES } from "../../shared/constants";
import type { MenuPhotos } from "../../shared/types/MenuPhotos";
import { mockBackdrop, mockGenre } from "../adapters/mock";

/** Only the photos the menu's carousels show, so no page carries every genre to render its menu. */
export default defineEventHandler((): MenuPhotos => ({
    home: mockBackdrop("home")!,
    ...(Object.fromEntries(
        GENRES.map((name) => [name, scatterItems(mockGenre(name)!).map(({ photo }) => photo)]),
    ) as Omit<MenuPhotos, "home">),
}));
