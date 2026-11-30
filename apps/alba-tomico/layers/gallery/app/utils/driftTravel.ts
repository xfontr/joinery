// The biggest photo's travel over one pass through the viewport, in px
const TRAVEL_PX = 140;
// The smallest photos sink by this share of the biggest one's travel instead of rising
const SINK = 0.35;
// Nudges by order, so two photos of one size never move in lockstep
const JITTER = [0, 0.12, -0.08, 0.05, -0.12, 0.09];

const clamp = (value: number) => Math.min(Math.max(value, -SINK), 1);

/**
 * How far each scattered photo drifts up as it scrolls through the viewport, in px, by its area:
 * the biggest read as nearest and rise past the scroll, the smallest lag behind it and sink.
 */
export const driftTravel = (areas: readonly number[]): number[] => {
    const sorted = areas.toSorted((a, b) => a - b);
    const last = Math.max(sorted.length - 1, 1);

    return areas.map((area, order) => {
        const rank = sorted.indexOf(area) / last;

        return TRAVEL_PX * clamp(-SINK + rank * (1 + SINK) + JITTER[order % JITTER.length]!);
    });
};
