// WordPress hands some slugs back percent-encoded, so a pasted path and the catalog's may differ
const samePath = (path: string): string => decodeURIComponent(path).toLowerCase();

/** Where a testimonio's path stands in a hand-picked list, or `undefined` when it isn't on it. */
export const featuredRank = (chosen: readonly string[]): ((path: string) => number | undefined) => {
    const ranks = new Map(chosen.map((path, index) => [samePath(path), index]));

    return (path) => ranks.get(samePath(path));
};
