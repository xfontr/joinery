/** Hands a project's first photo back to its cover, at the scroll it was left, on the way back. */
export default defineNuxtPlugin((nuxtApp) => {
    const router = useRouter();
    const carried = useCarriedCover();
    const genreScroll = new Map<string, number>();
    let restore: number | undefined;

    router.beforeEach((to, from) => {
        if (from.name === "genre") genreScroll.set(from.path, scrollY);

        const backToItsGenre =
            from.name === "genre-project" &&
            to.name === "genre" &&
            to.params.genre === from.params.genre;

        if (!backToItsGenre) return;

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
