import type { Libro } from "#layers/catalog/shared/types/Libro";

const RELATED = 6;

/** Other books of the same field, or for a title outside the collection, the other such titles. */
export const useRelatedBooks = (source: MaybeRefOrGetter<Libro>) => {
    const libro = toValue(source);

    return useAsyncData(`related:${libro.slug}`, async () =>
        (await $fetch<Libro[]>("/api/libros"))
            .filter(
                ({ slug, field, series }) =>
                    slug !== libro.slug && (libro.field ? field === libro.field : !series),
            )
            .slice(0, RELATED)
            .map(toDirectoryBook),
    );
};
