import Matter from "matter-js";
import { uniformFloat64 } from "pure-rand/distribution/uniformFloat64";
import { xoroshiro128plus } from "pure-rand/generator/xoroshiro128plus";
import type { Photo } from "#layers/genres/shared/types/Photo";
import type { ScatterStyles } from "#layers/genres/shared/types/Scatter";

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

// One viewport per old breakpoint band, in the order of GalleryScatter's media queries; the first,
// third and last are the baseline's 390, 768 and 1280 px captures, where a box matches live in px.
export const SCATTER_BANDS: ScatterBand[] = [
    { width: 390, height: 844, baseSize: 80, photosPerScreen: 2.9, photosPerChunk: 0.5 },
    { width: 624, height: 936, baseSize: 100, photosPerScreen: 2, photosPerChunk: 1 },
    { width: 768, height: 1024, baseSize: 120, photosPerScreen: 2, photosPerChunk: 1 },
    { width: 1152, height: 864, baseSize: 135, photosPerScreen: 2, photosPerChunk: 1 },
    { width: 1280, height: 800, baseSize: 150, photosPerScreen: 2, photosPerChunk: 1 },
];

/** In `vw` of the band's viewport, the unit the old site's px were relative to. */
interface ScatterBox {
    left: number;
    top: number;
    width: number;
    height: number;
}

export interface Scatter {
    height: number;
    boxes: ScatterBox[];
}

type Size = Pick<Photo, "width" | "height">;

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

    const px = bodies.map(({ bounds, position }) => {
        const width = (bounds.max.x - bounds.min.x) * SHRINK;
        const height = (bounds.max.y - bounds.min.y) * SHRINK;

        return { left: position.x - width / 2, top: position.y - height / 2, width, height };
    });

    // Later photos spawn below the bottom wall, so the walls don't bound them
    const offset = Math.min(0, ...px.map(({ top }) => top));
    const bottom = Math.max(screenH, ...px.map(({ top, height }) => top - offset + height));
    const vw = (value: number): number => Number(((value / band.width) * 100).toFixed(3));

    return {
        height: vw(bottom),
        boxes: px.map(({ left, top, width, height }) => ({
            left: vw(left),
            top: vw(top - offset),
            width: vw(width),
            height: vw(height),
        })),
    };
};

/** Every band's layout as custom properties, which the scatter's media queries pick between. */
export const scatterStyles = (photos: Size[], seed: number): ScatterStyles => {
    const layouts = SCATTER_BANDS.map((band) => scatterLayout(photos, band, seed));

    return {
        container: Object.fromEntries(
            layouts.map(({ height }, band) => [`--scatter-height-${band}`, `${height}vw`]),
        ),
        boxes: photos.map((_, order) =>
            Object.fromEntries(
                layouts.flatMap(({ boxes }, band) => {
                    const { left, top, width, height } = boxes[order]!;

                    return [
                        [`--left-${band}`, `${left}vw`],
                        [`--top-${band}`, `${top}vw`],
                        [`--width-${band}`, `${width}vw`],
                        [`--height-${band}`, `${height}vw`],
                    ];
                }),
            ),
        ),
    };
};
