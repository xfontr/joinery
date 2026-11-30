import { gsap } from "gsap";
import type { Ref } from "vue";

// Seconds each photo lags behind the scroll
const CATCH_UP = 0.8;

/** Drifts each `[data-scatter-box]` in `root` at its own speed as the page scrolls. */
export const useScatterDrift = (root: Readonly<Ref<HTMLElement | null>>) => {
    useScrollMotion(root, (calm) => {
        if (calm) return;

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
    });
};
