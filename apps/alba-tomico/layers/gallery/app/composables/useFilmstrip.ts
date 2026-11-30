import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Ref } from "vue";
import type { Photo } from "#layers/genres/shared/types/Photo";

// Seconds the strip lags behind the scroll
const CATCH_UP = 1;
// % of a photo's width it slides inside its frame, either way
const PARALLAX = 9;
// Overscan that keeps a frame from showing past its sliding photo's edge
const PARALLAX_SCALE = 1.25;
// Degrees
const MAX_LEAN = 6;
const LEAN_PER_VELOCITY = -1 / 400;
// Seconds a lean takes to settle back to upright
const SETTLE = 0.8;

const lean = (frames: HTMLElement[]) => {
    const skew = { value: 0 };
    const setSkew = gsap.quickSetter(frames, "skewX", "deg") as (value: number) => void;

    return (velocity: number) => {
        const target = gsap.utils.clamp(-MAX_LEAN, MAX_LEAN, velocity * LEAN_PER_VELOCITY);

        if (Math.abs(target) <= Math.abs(skew.value)) return;

        skew.value = target;
        gsap.to(skew, {
            value: 0,
            duration: SETTLE,
            ease: "power3",
            overwrite: true,
            onUpdate: () => setSkew(skew.value),
        });
    };
};

const parallax = (frame: HTMLElement, slide: gsap.core.Tween) =>
    gsap.fromTo(
        frame.querySelector("[data-parallax]"),
        { xPercent: -PARALLAX, scale: PARALLAX_SCALE },
        {
            xPercent: PARALLAX,
            scale: PARALLAX_SCALE,
            ease: "none",
            scrollTrigger: {
                trigger: frame,
                containerAnimation: slide,
                start: "left right",
                end: "right left",
                scrub: true,
            },
        },
    );

/**
 * A project's filmstrip: the page scrolls down through a sticky `runway` while `track` slides
 * sideways, each `[data-frame]` panning its `[data-parallax]` photo. Returns the runway's style.
 */
export const useFilmstrip = (
    runway: Readonly<Ref<HTMLElement | null>>,
    track: Readonly<Ref<HTMLElement | null>>,
    photos: () => readonly Photo[],
) => {
    // Sized from the photos' aspects rather than measured, so the server renders it
    const runwayStyle = computed(() => {
        const frames = photos().reduce((sum, { width, height }) => sum + width / height, 0);
        const gaps = Math.max(photos().length - 1, 0);

        return {
            height: `calc(${frames} * 100vh + ${gaps} * var(--spacing-s) - 100vw + 100vh)`,
        };
    });

    useScrollMotion(runway, (calm) => {
        const frames = gsap.utils.toArray<HTMLElement>("[data-frame]");
        const onVelocity = calm ? undefined : lean(frames);

        const slide = gsap.to(track.value, {
            x: () => -(track.value!.scrollWidth - innerWidth),
            ease: "none",
            scrollTrigger: {
                trigger: runway.value,
                start: "top top",
                end: "bottom bottom",
                scrub: calm || CATCH_UP,
                invalidateOnRefresh: true,
                onUpdate: (self) => onVelocity?.(self.getVelocity()),
            },
        });

        if (!calm) for (const frame of frames) parallax(frame, slide);

        ScrollTrigger.refresh();
    });

    return { runwayStyle };
};
