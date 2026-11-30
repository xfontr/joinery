const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Whether the full-screen menu is open; setting it pans the menu in or out along the strip. */
export const useMenu = () => {
    const open = useMenuOpen();
    const route = useRoute();

    return computed({
        get: () => open.value,
        set: (value: boolean) => {
            if (value === open.value) return;

            if (!import.meta.client || !document.startViewTransition || calm()) {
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
