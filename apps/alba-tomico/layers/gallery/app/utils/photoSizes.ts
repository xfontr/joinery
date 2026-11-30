import type { Photo } from "#layers/genres/shared/types/Photo";

/** `sizes` for `GenresPhoto`, keyed by `image.screens`; a key holds from its screen to the next. */
export const PHOTO_SIZES = {
    fullBleed: "xs:100vw phone:100vw tablet:100vw laptop:100vw desktop:100vw 2xl:100vw",
    grid: "xs:50vw phone:33vw tablet:25vw laptop:17vw desktop:13vw",
    scatter: "xs:100vw tablet:50vw",
} as const;

/** How much bigger than its frame a filmstrip photo is drawn, so its parallax never shows an edge. */
export const FILMSTRIP_OVERSCAN = 1.25;

// A typical screen's height over its width from each key on, read on the tall side so a frame is
// never cut blurry; `@nuxt/image` takes no `vh`, so a screen-tall frame is sized in `vw` by these
const SCREEN_SHAPES = { wide: 1.4, tablet: 1.4, laptop: 0.75, desktop: 0.65 };

/**
 * `sizes` for a filmstrip frame: screen-wide in the stack below `wide`, then screen-tall and as wide
 * as its photo's aspect makes it.
 */
export const filmstripSizes = ({ width, height }: Photo) =>
    [
        "xs:100vw phone:100vw",
        ...Object.entries(SCREEN_SHAPES).map(([screen, shape]) => {
            const share = (width / height) * shape * FILMSTRIP_OVERSCAN * 100;

            return `${screen}:${Math.ceil(share)}vw`;
        }),
    ].join(" ");
