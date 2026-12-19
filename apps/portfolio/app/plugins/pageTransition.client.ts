export default defineNuxtPlugin((nuxtApp) => {
    const root = document.documentElement;
    let running: ViewTransition | undefined;

    nuxtApp.hook("page:view-transition:start", (transition) => {
        root.dataset.pageTransition = "rise";
        running = transition;

        void transition.finished.finally(() => {
            delete root.dataset.pageTransition;
            running = undefined;
        });
    });

    // Safari stores a page in the back-forward cache with a running transition frozen mid-run
    window.addEventListener("pagehide", () => running?.skipTransition());
});
