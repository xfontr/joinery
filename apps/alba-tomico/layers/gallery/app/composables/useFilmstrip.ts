import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Ref } from "vue";
import type { Photo } from "#layers/genres/shared/types/Photo";

// Seconds the strip lags behind the scroll
const CATCH_UP = 1;
// % of a photo's width it slides inside its frame, either way, at the screen's edge
const PARALLAX = 9;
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

/**
 * Pans and zooms each frame's photo by how far the frame hangs off the screen: whole at 1x while
 * the frame is in view, overscanned and slid towards the edge it is crossing.
 */
const depth = (frames: HTMLElement[]) => {
    const photos = frames.map((frame) => {
        const photo = frame.querySelector("[data-parallax]");

        return {
            frame,
            setX: gsap.quickSetter(photo, "xPercent") as (value: number) => void,
            setScale: gsap.quickSetter(photo, "scale") as (value: number) => void,
        };
    });

    return (trackX: number) => {
        for (const { frame, setX, setScale } of photos) {
            const left = frame.offsetLeft + trackX;
            const width = frame.offsetWidth;
            const past = Math.max(0, -left) - Math.max(0, left + width - innerWidth);
            const hang = gsap.utils.clamp(-1, 1, past / width);

            // Squared so the zoom eases into 1x, and the slide never outruns the overscan's margin
            setScale(1 + (FILMSTRIP_OVERSCAN - 1) * hang * hang);
            setX(PARALLAX * hang * Math.abs(hang));
        }
    };
};

// Lenis reads only a vertical wheel, so a trackpad's sideways swipe would leave the strip still
const swipeSideways = (lenis: ReturnType<typeof useNuxtApp>["$lenis"]) => {
    if (lenis) {
        const before = lenis.options.gestureOrientation;

        lenis.options.gestureOrientation = "both";

        return () => (lenis.options.gestureOrientation = before);
    }

    const onWheel = (event: WheelEvent) => {
        if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;

        event.preventDefault();
        scrollBy({ top: event.deltaX });
    };

    addEventListener("wheel", onWheel, { passive: false });

    return () => removeEventListener("wheel", onWheel);
};

/**
 * A project's filmstrip from the `wide` breakpoint up: the page scrolls down, or sideways, through
 * a sticky `runway` while `track` slides sideways, each `[data-frame]` panning and zooming its
 * `[data-parallax]` photo. Returns the runway's style, which only applies from `wide` up.
 */
export const useFilmstrip = (
    runway: Readonly<Ref<HTMLElement | null>>,
    track: Readonly<Ref<HTMLElement | null>>,
    photos: () => readonly Photo[],
) => {
    const { $lenis } = useNuxtApp();

    // Sized from the photos' aspects rather than measured, so the server renders it
    const runwayStyle = computed(() => {
        const frames = photos().reduce((sum, { width, height }) => sum + width / height, 0);
        const gaps = Math.max(photos().length - 1, 0);

        return {
            "--runway": `calc(${frames} * 100vh + ${gaps} * var(--spacing-s) - 100vw + 100vh)`,
        };
    });

    const wide = import.meta.client
        ? getComputedStyle(document.documentElement).getPropertyValue("--breakpoint-wide")
        : "";

    useScrollMotion(
        runway,
        (calm) => {
            const frames = gsap.utils.toArray<HTMLElement>("[data-frame]");
            const onVelocity = calm ? undefined : lean(frames);
            const onSlide = calm ? undefined : depth(frames);

            gsap.to(track.value, {
                x: () => -(track.value!.scrollWidth - innerWidth),
                ease: "none",
                onUpdate: () => onSlide?.(gsap.getProperty(track.value, "x") as number),
                scrollTrigger: {
                    trigger: runway.value,
                    start: "top top",
                    end: "bottom bottom",
                    scrub: calm || CATCH_UP,
                    invalidateOnRefresh: true,
                    onUpdate: (self) => onVelocity?.(self.getVelocity()),
                },
            });

            ScrollTrigger.refresh();
            onSlide?.(gsap.getProperty(track.value, "x") as number);

            return swipeSideways($lenis);
        },
        `(min-width: ${wide.trim()})`,
    );

    return { runwayStyle };
};
