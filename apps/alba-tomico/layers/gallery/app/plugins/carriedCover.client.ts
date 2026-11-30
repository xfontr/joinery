export default defineNuxtPlugin((nuxtApp) => {
    const router = useRouter();
    const carried = useCarriedCover();
    const genreScroll = new Map<string, number>();
    let restore: number | undefined;

    router.beforeEach((to, from) => {
        const [genre, project] = from.path.split("/").filter(Boolean);

        if (genre && !project) genreScroll.set(from.path, scrollY);
        if (!project || to.path !== `/${genre}`) return;

        // Back to its own genre, a project's first photo shrinks into its cover where it was left
        carried.value = from.path;
        restore = genreScroll.get(to.path);
        if (restore !== undefined) to.meta.scrollToTop = false;
    });

    // Nuxt scrolls only after the view transition has captured the page, a frame too late
    nuxtApp.hook("page:finish", () => {
        if (restore === undefined) return;
        scrollTo({ top: restore, behavior: "instant" });
        restore = undefined;
    });

    nuxtApp.hook("page:view-transition:start", (transition) => {
        void transition.finished.finally(() => {
            carried.value = null;
        });
    });
});
