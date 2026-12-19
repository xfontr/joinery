import type { Photo } from "#layers/genres/shared/types/Photo";

/** The index after `from` of the next photo whose rendition has loaded, wrapping past the end. */
export const nextLoaded = (
    photos: Photo[],
    from: number,
    loaded: ReadonlySet<string>,
): number | undefined =>
    Array.from(
        { length: Math.max(photos.length - 1, 0) },
        (_, step) => (from + step + 1) % photos.length,
    ).find((index) => loaded.has(photos[index]!.src));
