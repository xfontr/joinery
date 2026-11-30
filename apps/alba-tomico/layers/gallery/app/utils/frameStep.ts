// Sub-pixel layout leaves a frame that is already in place a fraction of a pixel off zero
const SETTLED_PX = 1;

/**
 * How far to scroll to bring the next frame's left edge to the screen's, given every frame's left
 * edge relative to it, or `undefined` past the last frame either way.
 */
export const frameStep = (edges: readonly number[], direction: 1 | -1): number | undefined =>
    direction === 1
        ? edges.find((left) => left > SETTLED_PX)
        : edges.findLast((left) => left < -SETTLED_PX);
