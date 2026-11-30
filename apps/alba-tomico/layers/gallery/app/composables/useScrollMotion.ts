import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Ref } from "vue";

gsap.registerPlugin(ScrollTrigger);

const CONDITIONS = {
    calm: "(prefers-reduced-motion: reduce)",
    lively: "(prefers-reduced-motion: no-preference)",
};

/**
 * Runs `setup` scoped to `root` once it mounts, told whether the reader asked for reduced motion.
 * Everything it creates is reverted on unmount, and rebuilt when that preference changes.
 */
export const useScrollMotion = (
    root: Readonly<Ref<HTMLElement | null>>,
    setup: (calm: boolean) => void,
) => {
    let media: gsap.MatchMedia | undefined;

    onMounted(() => {
        if (!root.value) return;

        media = gsap.matchMedia(root.value);
        media.add(CONDITIONS, ({ conditions }) => setup(Boolean(conditions?.calm)));
    });

    onBeforeUnmount(() => media?.revert());
};
