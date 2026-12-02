import type { Gallery } from "#core/domain/content";

export interface GalleryReader {
    getGallery(slug: string): Promise<Gallery>;
}

export const isGalleryReader = (provider: object): provider is GalleryReader =>
    typeof (provider as Partial<GalleryReader>).getGallery === "function";
