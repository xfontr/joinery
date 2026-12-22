import { WALL_FACES } from "#layers/catalog/shared/constants";

const readCatalog = async () => {
    const [interviews, prologues, libros] = await Promise.all([
        $fetch("/api/testimonios/entrevista"),
        $fetch("/api/testimonios/prologo"),
        $fetch("/api/libros"),
    ]);

    return {
        directory: toDirectory(interviews, libros, WALL_FACES),
        // A volume page lists its prologues too, so a book's count does
        everyone: toDirectory([...interviews, ...prologues], libros, WALL_FACES),
        libros,
    };
};

/** Every interview and volume, for the pages that browse them; some 5,800 names in the payload. */
export const useDirectory = () =>
    useAsyncData("directory", async () => (await readCatalog()).directory);

/** The header's panels; the prerender shares one read across every page. */
export const useSiteMenu = () =>
    useAsyncData("site-menu", async () => {
        const { directory, everyone, libros } = await readCatalog();

        return toSiteMenu(everyone, { people: directory.people.length, titles: libros.length });
    });

/** Every title with its count of protagonists and a couple of their names, for the books page. */
export const useShelf = () =>
    useAsyncData("shelf", async () => {
        const { everyone, libros } = await readCatalog();

        return toShelf(everyone, libros);
    });
