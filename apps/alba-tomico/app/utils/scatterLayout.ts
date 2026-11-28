import Matter from "matter-js";
import { uniformFloat64 } from "pure-rand/distribution/uniformFloat64";
import { xoroshiro128plus } from "pure-rand/generator/xoroshiro128plus";
import type { Photo } from "#shared/types/Photo";

const SCALE_RANGE: [number, number] = [3, 4];
const MARGIN = 60;
const BORDER_THICKNESS = 200;
const SIM_STEPS = 600;
const STEP_MS = 16;
const SHRINK = 0.7;

export interface ScatterBand {
    width: number;
    height: number;
    baseSize: number;
    photosPerScreen: number;
    photosPerChunk: number;
}

// One reference viewport per old breakpoint band, in the order of PhotoScatter's media queries
export const SCATTER_BANDS: ScatterBand[] = [
    { width: 390, height: 844, baseSize: 80, photosPerScreen: 2.9, photosPerChunk: 0.5 },
    { width: 624, height: 936, baseSize: 100, photosPerScreen: 2, photosPerChunk: 1 },
    { width: 896, height: 1120, baseSize: 120, photosPerScreen: 2, photosPerChunk: 1 },
    { width: 1152, height: 864, baseSize: 135, photosPerScreen: 2, photosPerChunk: 1 },
    { width: 1440, height: 900, baseSize: 150, photosPerScreen: 2, photosPerChunk: 1 },
];

/** Percentages of the scatter's box, so a band's layout scales with the viewport inside it. */
export interface ScatterBox {
    left: number;
    top: number;
    width: number;
    height: number;
}

export interface Scatter {
    aspectRatio: number;
    boxes: ScatterBox[];
}

type Size = Pick<Photo, "width" | "height">;

const percent = (part: number, whole: number): number => Number(((part / whole) * 100).toFixed(3));

const walls = (width: number, height: number): Matter.Body[] => {
    const half = BORDER_THICKNESS / 2;
    const options = { isStatic: true };

    return [
        Matter.Bodies.rectangle(width / 2, -half, width * 2, BORDER_THICKNESS, options),
        Matter.Bodies.rectangle(width / 2, height + half, width * 2, BORDER_THICKNESS, options),
        Matter.Bodies.rectangle(-half, height / 2, BORDER_THICKNESS, height * 2, options),
        Matter.Bodies.rectangle(width + half, height / 2, BORDER_THICKNESS, height * 2, options),
    ];
};

/** The old site's matter-js scatter for one band, drawn from `seed` instead of `Math.random`. */
export const scatterLayout = (photos: Size[], band: ScatterBand, seed: number): Scatter => {
    const rng = xoroshiro128plus(seed);
    const random = (): number => uniformFloat64(rng);
    const { baseSize } = band;
    const screenH = (band.height * photos.length) / band.photosPerScreen;
    const chunkHeight = baseSize * 3;

    const bodies = photos.map((photo, order) => {
        const scale = random() * (SCALE_RANGE[1] - SCALE_RANGE[0]) + SCALE_RANGE[0];
        const width = baseSize * scale;
        const height = width / (photo.width / photo.height);
        const x = random() * (band.width - width - MARGIN * 2) + MARGIN + width / 2;
        const yMin = Math.floor(order / band.photosPerChunk) * chunkHeight;
        const y = random() * (chunkHeight - height - MARGIN * 2) + yMin + MARGIN + height / 2;

        return Matter.Bodies.rectangle(x, y, width, height, {
            restitution: 0,
            frictionAir: 0.3,
            angle: 0,
            inertia: Infinity,
        });
    });

    const engine = Matter.Engine.create();
    engine.gravity.y = 0;
    Matter.Composite.add(engine.world, [...walls(band.width, screenH), ...bodies]);

    for (let step = 0; step < SIM_STEPS; step++) Matter.Engine.update(engine, STEP_MS);

    return {
        aspectRatio: band.width / screenH,
        boxes: bodies.map(({ bounds, position }) => {
            const width = (bounds.max.x - bounds.min.x) * SHRINK;
            const height = (bounds.max.y - bounds.min.y) * SHRINK;

            return {
                left: percent(position.x - width / 2, band.width),
                top: percent(position.y - height / 2, screenH),
                width: percent(width, band.width),
                height: percent(height, screenH),
            };
        }),
    };
};

export interface ScatterStyles {
    container: Record<string, string>;
    boxes: Record<string, string>[];
}

/** Every band's layout as custom properties, which the scatter's media queries pick between. */
export const scatterStyles = (photos: Size[], seed: number): ScatterStyles => {
    const layouts = SCATTER_BANDS.map((band) => scatterLayout(photos, band, seed));

    return {
        container: Object.fromEntries(
            layouts.map(({ aspectRatio }, band) => [`--ratio-${band}`, String(aspectRatio)]),
        ),
        boxes: photos.map((_, order) =>
            Object.fromEntries(
                layouts.flatMap(({ boxes }, band) => {
                    const { left, top, width, height } = boxes[order]!;

                    return [
                        [`--left-${band}`, `${left}%`],
                        [`--top-${band}`, `${top}%`],
                        [`--width-${band}`, `${width}%`],
                        [`--height-${band}`, `${height}%`],
                    ];
                }),
            ),
        ),
    };
};
