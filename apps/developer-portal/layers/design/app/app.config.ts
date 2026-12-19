export default defineAppConfig({
    ui: {
        container: {
            // The stock `sm:px-6 lg:px-8` outlive a `md:`-only override, so both steps are restated
            base: "sm:px-4 md:px-10 lg:px-10",
        },
        dashboardPanel: {
            slots: { root: "pb-7", body: "bg-muted *:shrink-0" },
        },
        prose: {
            img: {
                // The docs' only images are status badges, which sit inline at their own size.
                slots: { base: "inline-block rounded-none" },
                variants: { width: { false: "w-auto" } },
                defaultVariants: { zoom: false },
            },
        },
        card: {
            variants: {
                variant: {
                    flush: {
                        root: "bg-default ring ring-default divide-y divide-default",
                        body: "p-0 sm:p-0",
                    },
                    // A whole card that is one link, rendered `:as="NuxtLink"`
                    link: {
                        root: "border border-default bg-default transition-colors hover:bg-elevated/50",
                        header: "p-0 sm:p-0",
                        body: "p-4 sm:p-4",
                    },
                },
            },
        },
    },
});
