import tv from "./theme/tv";

export default defineAppConfig({
    ui: {
        colors: {
            primary: "crimson",
            // `@joinery/forms` words its slow-reply notice in it
            secondary: "ink",
            neutral: "ink",
            error: "crimson",
        },
        // The lab's gutter, as `site-wrap` sets it, for every Nuxt UI layout that wraps a container
        container: {
            base: "w-full max-w-(--ui-container) mx-auto px-[clamp(1rem,3.2vw,2.75rem)]",
        },
        button: {
            slots: { base: "min-h-11 justify-center font-sans font-medium" },
            // The lab's hovers: its solid buttons turn crimson, its outline one fills
            compoundVariants: [
                {
                    color: "neutral",
                    variant: "solid",
                    class: "hover:bg-primary active:bg-primary",
                },
                {
                    color: "neutral",
                    variant: "outline",
                    class: "bg-transparent ring-(length:--rule-width) ring-current hover:bg-inverted hover:text-inverted active:bg-inverted",
                },
            ],
        },
        breadcrumb: {
            slots: {
                root: "font-sans",
                list: "flex-wrap gap-0",
                link: "min-h-11 min-w-11 text-meta font-normal",
                separator: "px-1 text-muted",
                separatorIcon: "size-3",
            },
            compoundVariants: [
                {
                    active: false,
                    to: true,
                    class: { link: "hover:text-primary hover:underline" },
                },
            ],
        },
        input: {
            slots: { base: "min-h-11 font-sans" },
            // The lab's search field: white on paper, behind the heavier rule
            variants: {
                variant: {
                    search: "text-highlighted bg-elevated ring-(length:--rule-width) ring-inset ring-accented",
                },
            },
            compoundVariants: [
                {
                    color: "primary",
                    variant: "search",
                    class: "outline-primary/25 focus-visible:outline-3 focus-visible:ring-primary",
                },
            ],
        },
        checkbox: {
            slots: { root: "items-center", label: "flex min-h-11 items-center" },
        },
        tv,
    },
});
