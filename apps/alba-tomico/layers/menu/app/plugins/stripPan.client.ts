export default defineNuxtPlugin(() => {
    const router = useRouter();
    const open = useMenuOpen();
    const menu = useMenu();

    router.beforeEach((to, from) => {
        if (!from.matched.length) return;
        to.meta.viewTransition = { types: navigationPan(from.path, to.path, open.value) };
    });

    router.afterEach((_to, _from, failure) => {
        // A page change already pans the menu away inside its own transition
        if (!failure) open.value = false;
        // Picking the page already shown never navigates, so the menu pans closed by itself
        else menu.value = false;
    });
});
