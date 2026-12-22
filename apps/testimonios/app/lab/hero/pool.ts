import { type Person, people, stars } from "../fixtures";

const starPhotos = new Set(stars.map(({ img }) => img));

/** Every portrait once, the recognisable people first. */
export const pool: Person[] = [...stars, ...people.filter(({ img }) => !starPhotos.has(img))];

/** The person shown on a hover label, and where the label sits on screen. */
export const tip = ref<{ name: string; role: string; x: number; y: number }>();

/** Whether the visitor asked the system for less motion. */
export const reducedMotion = (): boolean => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The whole pool laid out `cols` by `rows`, the best-known faces in the top-right
 * corner that a `zoom`× zoom anchored there shows first.
 */
export const wallField = (cols: number, rows: number, zoom: number): Person[] => {
    const cells = Array.from({ length: cols * rows }, (_, index) => index);

    const corner = cells.filter(
        (index) => index % cols >= cols - cols / zoom && index < cols * (rows / zoom),
    );

    const rest = cells.filter((index) => !corner.includes(index));
    const placed: Person[] = [];
    for (const [rank, cell] of [...corner, ...rest].entries())
        placed[cell] = pool[rank % pool.length]!;

    return placed;
};
