import type { Photo as ContentPhoto } from "@joinery/content";
import type { Photo } from "#layers/genres/shared/types/Photo";

const LOCALE = "en";

/** An empty `alt` falls back to the default alt where the photo renders, since that is UI copy. */
export const toPhoto = ({ url, alt, width, height, featured }: ContentPhoto): Photo => ({
    src: url,
    alt: alt[LOCALE] ?? "",
    width,
    height,
    featured,
});

/** Leaves out a photo ImageKit has no size for, since the layouts divide by its aspect ratio. */
export const toPhotos = (photos: ContentPhoto[]): Photo[] =>
    photos.filter(({ width, height }) => width > 0 && height > 0).map(toPhoto);
