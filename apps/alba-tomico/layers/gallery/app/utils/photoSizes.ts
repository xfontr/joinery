/** `sizes` for `GenresPhoto`, keyed by `image.screens`; a key holds from its screen to the next. */
export const PHOTO_SIZES = {
    fullBleed: "xs:100vw phone:100vw tablet:100vw laptop:100vw desktop:100vw 2xl:100vw",
    grid: "xs:50vw phone:33vw tablet:25vw laptop:17vw desktop:13vw",
    scatter: "xs:100vw tablet:50vw",
} as const;
