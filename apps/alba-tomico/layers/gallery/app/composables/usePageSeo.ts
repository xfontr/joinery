import type { Photo } from "#layers/genres/shared/types/Photo";

// The size share cards render at
const CARD = { width: 1200, height: 630 };

interface PageSeo {
    /** Left out on the landing, whose title is the site's name alone. */
    title?: string;
    description: string;
    /** The photo the page's share card is cut from. */
    photo?: Photo;
}

/** A page's title, description and share card. */
export const usePageSeo = ({ title, description, photo }: PageSeo) => {
    const $img = useImage();

    useSeoMeta({
        title,
        description,
        ogDescription: description,
        ...(photo && {
            ogImage: $img(photo.src, CARD),
            ogImageWidth: CARD.width,
            ogImageHeight: CARD.height,
            ogImageAlt: photo.alt || undefined,
            twitterCard: "summary_large_image",
        }),
    });
};
