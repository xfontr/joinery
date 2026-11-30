/** The genre the page's `:genre` param names, or a 404 when it names none. */
export const useGenreRoute = async () => {
    const name = String(useRoute<"genre" | "genre-project">().params.genre);

    if (!isGenre(name)) throw createError({ status: 404, fatal: import.meta.client });

    return { name, genre: await useGenre(name) };
};
