import { WALL_FACES } from "#layers/catalog/shared/constants";
import type { Libro } from "#layers/catalog/shared/types/Libro";
import type { TestimonioSummary } from "#layers/catalog/shared/types/TestimonioSummary";

const readCatalog = async () => {
    const [interviews, libros] = await Promise.all([
        $fetch<TestimonioSummary[]>("/api/testimonios/entrevista"),
        $fetch<Libro[]>("/api/libros"),
    ]);

    return { directory: toDirectory(interviews, libros, WALL_FACES), libros };
};

/** Every protagonist and volume, for the pages that browse them; some 5,800 names in the payload. */
export const useDirectory = () =>
    useAsyncData("directory", async () => (await readCatalog()).directory);

/** The header's panels; the prerender shares one read across every page. */
export const useSiteMenu = () =>
    useAsyncData("site-menu", async () => {
        const { directory, libros } = await readCatalog();

        return toSiteMenu(directory, libros.length);
    });

/** Every title with its count of protagonists and a couple of their names, for the books page. */
export const useShelf = () =>
    useAsyncData("shelf", async () => {
        const { directory, libros } = await readCatalog();

        return toShelf(directory, libros);
    });
