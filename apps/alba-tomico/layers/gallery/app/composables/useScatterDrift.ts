import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// Seconds each photo takes to catch up with the scroll, which gives the drift its weight
const CATCH_UP = 0.8;

/**
 * Drifts each `[data-scatter-box]` in `root` at its own speed as the page scrolls, by `driftTravel`.
 * It tweens the box's `--drift`, which its `transform` reads.
 */
export const useScatterDrift = (root: Readonly<Ref<HTMLElement | null>>) => {
    let context: gsap.Context | undefined;

    onMounted(() => {
        if (!root.value || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        context = gsap.context(() => {
            const boxes = gsap.utils.toArray<HTMLElement>("[data-scatter-box]");
            const travel = driftTravel(boxes.map((box) => box.offsetWidth * box.offsetHeight));

            boxes.forEach((box, order) => {
                // Tweening `y` would have GSAP reset `translate`, which carries the reveal's lift
                gsap.fromTo(
                    box,
                    { "--drift": `${travel[order]}px` },
                    {
                        "--drift": `${-travel[order]!}px`,
                        ease: "none",
                        scrollTrigger: {
                            trigger: box,
                            start: "top bottom",
                            end: "bottom top",
                            scrub: CATCH_UP,
                        },
                    },
                );
            });
        }, root.value);
    });

    onBeforeUnmount(() => context?.revert());
};
