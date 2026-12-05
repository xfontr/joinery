import type { Ref } from "vue";

const STEP_MS = 110;

const FRAMES: Keyframe[] = [
    { opacity: 0, transform: "translateY(1.5rem)" },
    { opacity: 1, transform: "none" },
];

/** Fades each `[data-reveal]` under `root` up as it scrolls in, staggered by its step value. */
export const useReveal = (root: Readonly<Ref<HTMLElement | null>>) => {
    let observer: IntersectionObserver | undefined;

    onMounted(() => {
        if (!root.value || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (!entry.isIntersecting) continue;
                    const element = entry.target as HTMLElement;
                    observer?.unobserve(element);
                    element.style.opacity = "";
                    element.animate(FRAMES, {
                        duration: 700,
                        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
                        delay: Number(element.dataset.reveal) * STEP_MS,
                        fill: "backwards",
                    });
                }
            },
            { rootMargin: "0px 0px -12% 0px" },
        );

        for (const element of root.value.querySelectorAll<HTMLElement>("[data-reveal]")) {
            element.style.opacity = "0";
            observer.observe(element);
        }
    });

    onBeforeUnmount(() => observer?.disconnect());
};
