const IN_VIEW_THRESHOLD = 0.2;

/**
 * Which `[data-order]` elements in `root` have come into view, each mapped to its place among those
 * that arrived with it, so a reveal can stagger them.
 */
export const useSeen = (root: Readonly<Ref<HTMLElement | null>>) => {
    const seen = ref(new Map<number, number>());
    let observer: IntersectionObserver | undefined;

    onMounted(() => {
        if (!root.value) return;

        observer = new IntersectionObserver(
            (entries) => {
                let arrived = 0;

                for (const { target, intersectionRatio } of entries) {
                    const order = Number((target as HTMLElement).dataset.order);

                    if (intersectionRatio > 0 && !seen.value.has(order)) {
                        seen.value.set(order, arrived++);
                    }
                }
            },
            { threshold: IN_VIEW_THRESHOLD },
        );

        for (const target of root.value.querySelectorAll("[data-order]")) observer.observe(target);
    });

    onBeforeUnmount(() => observer?.disconnect());

    return seen;
};
