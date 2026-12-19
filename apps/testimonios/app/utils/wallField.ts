/**
 * `people` laid out `cols` by `rows`, row by row, with the first of them in the top-right corner
 * that a `zoom`× close-up anchored there shows. A list shorter than the wall repeats.
 */
export const wallField = <T>(
    people: readonly T[],
    cols: number,
    rows: number,
    zoom: number,
): T[] => {
    if (people.length === 0) return [];

    const cells = Array.from({ length: cols * rows }, (_, index) => index);
    const inCorner = (index: number): boolean =>
        index % cols >= cols - cols / zoom && index < cols * (rows / zoom);
    const order = [...cells.filter(inCorner), ...cells.filter((index) => !inCorner(index))];
    const placed: T[] = [];

    for (const [rank, cell] of order.entries()) placed[cell] = people[rank % people.length]!;

    return placed;
};
