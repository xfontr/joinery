/** Seeded from the vocabulary, so a value nothing carries yet still shows its zero; nulls don't count. */
export const countBy = <Key extends string>(
    vocabulary: readonly Key[],
    values: readonly (Key | null)[],
): Record<Key, number> => {
    const counts = Object.fromEntries(vocabulary.map((key) => [key, 0])) as Record<Key, number>;

    for (const value of values) if (value !== null) counts[value] += 1;

    return counts;
};

/** `docs/audits/2026-09-25-portal.md` → `2026-09-25-portal`, the segment a record's route carries. */
export const recordId = (path: string): string =>
    (path.split("/").at(-1) ?? path).replace(/\.md$/i, "");
