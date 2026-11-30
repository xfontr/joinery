import { usePreferredReducedMotion } from "@vueuse/core";

/** Whether the full-screen menu is open; setting it pans the menu in or out along the strip. */
export const useMenu = () => {
    const open = useMenuOpen();
    const route = useRoute();
    const motion = usePreferredReducedMotion();

    return computed({
        get: () => open.value,
        set: (value: boolean) => {
            if (value === open.value) return;

            if (!import.meta.client || !document.startViewTransition || motion.value === "reduce") {
                open.value = value;
                return;
            }

            document.startViewTransition({
                update: async () => {
                    open.value = value;
                    await nextTick();
                },
                types: menuPan(route.path, value),
            });
        },
    });
};
