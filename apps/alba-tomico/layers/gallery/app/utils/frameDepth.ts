import { FILMSTRIP_OVERSCAN } from "./photoSizes";

// % of a photo's width it slides inside its frame, either way, at the screen's edge
const PARALLAX = 9;

/**
 * How a filmstrip frame's photo pans and zooms by how far the frame, `left` and `width` in px,
 * hangs off a screen `viewport` wide: whole at 1x while in view, overscanned and slid towards the
 * edge it is crossing.
 */
export const frameDepth = (left: number, width: number, viewport: number) => {
    const past = Math.max(0, -left) - Math.max(0, left + width - viewport);
    const hang = Math.min(Math.max(past / width, -1), 1);

    // Squared so the zoom eases into 1x, and the slide never outruns the overscan's margin
    return {
        scale: 1 + (FILMSTRIP_OVERSCAN - 1) * hang * hang,
        xPercent: PARALLAX * hang * Math.abs(hang),
    };
};
