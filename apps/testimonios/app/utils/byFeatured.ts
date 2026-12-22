/** Best known first, by their place on the hand-picked list; everyone off it after, in the list's order. */
export const byFeatured = (a: { featured?: number }, b: { featured?: number }): number =>
    (a.featured ?? Infinity) - (b.featured ?? Infinity);
