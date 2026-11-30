import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Ref } from "vue";

gsap.registerPlugin(ScrollTrigger);

/**
 * Runs `setup` scoped to `root` once it mounts, told whether the reader asked for reduced motion,
 * and only while `screen` matches. Everything it creates, and the cleanup it returns, is reverted
 * on unmount, and rebuilt when either condition changes.
 */
export const useScrollMotion = (
    root: Readonly<Ref<HTMLElement | null>>,
    setup: (calm: boolean) => void | (() => void),
    screen = "all",
) => {
    let media: gsap.MatchMedia | undefined;

    onMounted(() => {
        if (!root.value) return;

        media = gsap.matchMedia(root.value);
        media.add(
            {
                calm: `${screen} and (prefers-reduced-motion: reduce)`,
                lively: `${screen} and (prefers-reduced-motion: no-preference)`,
            },
            ({ conditions }) => setup(Boolean(conditions?.calm)),
        );
    });

    onBeforeUnmount(() => media?.revert());
};
