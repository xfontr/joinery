export default defineAppConfig({
    ui: {
        colors: {
            primary: "tide",
            secondary: "ochre",
            neutral: "ink",
            error: "danger",
        },
        // Merged into Nuxt UI's `px-4 sm:px-6 lg:px-8`, so every step it sets is named again
        container: {
            base: "px-5 sm:px-5 md:px-10 lg:px-10",
        },
        button: {
            slots: { base: "rounded-full min-h-11 min-w-11 justify-center" },
        },
        // Nuxt UI renders first and last only alongside prev and next, so they're hidden here.
        // Invisible rather than removed, so the page numbers don't shift at either end.
        pagination: {
            slots: {
                first: "hidden",
                prev: "disabled:invisible aria-disabled:invisible",
                next: "disabled:invisible aria-disabled:invisible",
                last: "hidden",
            },
        },
        checkbox: {
            slots: { root: "items-center", label: "flex min-h-11 items-center" },
        },
        navigationMenu: {
            slots: { link: "min-h-11" },
        },
        input: {
            slots: { base: "min-h-11" },
        },
    },
});
