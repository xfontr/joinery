export default defineNuxtPlugin(() => {
    const router = useRouter();
    const open = useMenuOpen();
    const menu = useMenu();

    router.beforeEach((to, from) => {
        if (!from.matched.length) return;
        to.meta.viewTransition = { types: navigationPan(from.path, to.path, open.value) };
    });

    router.afterEach((_to, _from, failure) => {
        if (!failure) open.value = false;
        // Picking the page already shown fails the navigation, so no page pan takes the menu away
        else menu.value = false;
    });
});
