import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Photo } from "#layers/genres/shared/types/Photo";

gsap.registerPlugin(ScrollTrigger);

// Seconds the strip takes to catch up with the scroll
const CATCH_UP = 1;
// How far a photo slides inside its frame across one pass, in % of its width either way
const PARALLAX = 9;
// Overscan that gives the parallax room, so a frame never shows past its photo's edge
const PARALLAX_SCALE = 1.25;
// Fast scrolling leans the frames, at most this many degrees, and they settle back when it slows
const MAX_LEAN = 6;
const LEAN_PER_VELOCITY = -1 / 400;
const SETTLE = 0.8;

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A project's filmstrip: the page scrolls down through a sticky `runway` while `track` slides
 * sideways, each `[data-frame]` panning its `[data-parallax]` photo. Returns the runway's style.
 */
export const useFilmstrip = (photos: () => readonly Photo[]) => {
    const runway = useTemplateRef<HTMLElement>("runway");
    const track = useTemplateRef<HTMLElement>("track");
    let context: gsap.Context | undefined;

    // One pixel scrolled moves the track one pixel, so the runway is as tall as the track
    // overflows, worked out from each screen-tall frame's aspect so the server renders it
    const runwayStyle = computed(() => {
        const frames = photos().reduce((sum, { width, height }) => sum + width / height, 0);
        const gaps = Math.max(photos().length - 1, 0);

        return {
            height: `calc(${frames} * 100vh + ${gaps} * var(--spacing-s) - 100vw + 100vh)`,
        };
    });

    const lean = (frames: HTMLElement[]) => {
        const skew = { value: 0 };
        const setSkew = gsap.quickSetter(frames, "skewX", "deg") as (value: number) => void;

        return (velocity: number) => {
            const target = Math.min(Math.max(velocity * LEAN_PER_VELOCITY, -MAX_LEAN), MAX_LEAN);

            if (Math.abs(target) <= Math.abs(skew.value)) return;

            skew.value = target;
            gsap.to(skew, {
                value: 0,
                duration: SETTLE,
                ease: "power3",
                overwrite: true,
                onUpdate: () => {
                    setSkew(skew.value);
                },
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

    onMounted(() => {
        const still = calm();

        context = gsap.context(() => {
            const frames = gsap.utils.toArray<HTMLElement>("[data-frame]");
            const onVelocity = still ? undefined : lean(frames);

            const slide = gsap.to(track.value, {
                x: () => -(track.value!.scrollWidth - innerWidth),
                ease: "none",
                scrollTrigger: {
                    trigger: runway.value,
                    start: "top top",
                    end: "bottom bottom",
                    scrub: still ? true : CATCH_UP,
                    invalidateOnRefresh: true,
                    onUpdate: (self) => onVelocity?.(self.getVelocity()),
                },
            });

            if (!still) for (const frame of frames) parallax(frame, slide);
        }, runway.value!);

        ScrollTrigger.refresh();
    });

    onBeforeUnmount(() => context?.revert());

    return { runwayStyle };
};
