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
        // The `--text-*` steps in main.css, so a variant's `text-button` replaces a size's `text-sm`
        tv: {
            twMergeConfig: {
                extend: {
                    theme: {
                        text: [
                            "h1",
                            "card",
                            "display",
                            "page",
                            "section",
                            "section-sm",
                            "service",
                            "row",
                            "item",
                            "brand",
                            "brand-lg",
                            "lead",
                            "button",
                            "proof",
                            "fine",
                            "label",
                        ],
                    },
                },
            },
        },
        button: {
            slots: { base: "rounded-full min-h-11 min-w-11 justify-center" },
            // Each look's classes sit in `compoundVariants`, which merge after `size`'s padding and text
            variants: { variant: { cta: "", ctaOutline: "", ctaLight: "", toggle: "" } },
            compoundVariants: [
                {
                    variant: "cta",
                    class: "bg-secondary px-6 py-[0.7rem] font-semibold text-button text-inverted hover:bg-secondary/90",
                },
                {
                    variant: "ctaOutline",
                    class: "px-6 py-[0.7rem] font-semibold text-button text-highlighted ring-[1.5px] ring-inverted ring-inset hover:bg-inverted/5",
                },
                {
                    variant: "ctaLight",
                    class: "bg-elevated px-6 py-[0.65rem] font-semibold text-base/loose text-inverted hover:bg-elevated/90",
                },
                {
                    variant: "toggle",
                    class: "shrink-0 rounded-none px-1 py-[0.7rem] font-semibold text-highlighted [font-size:inherit] [line-height:inherit]",
                },
            ],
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
        // A post or page body: no margin but the 1em between siblings
        prose: {
            h2: {
                slots: {
                    base: "my-0 [*+&]:mt-[1em] [&>a]:underline [&>a]:underline-offset-[0.2em] [&>a]:wrap-anywhere",
                },
            },
            h3: {
                slots: {
                    base: "my-0 text-[1.3125rem]/[1.4] [*+&]:mt-[1em] [&>a]:underline [&>a]:underline-offset-[0.2em] [&>a]:wrap-anywhere",
                },
            },
            p: { base: "my-0 [*+&]:mt-[1em]" },
            strong: { base: "font-semibold text-highlighted" },
            blockquote: { base: "my-0 border-s-2 ps-5 not-italic text-toned [*+&]:mt-[1em]" },
            ul: { base: "my-0 marker:text-inherit [*+&]:mt-[1em]" },
            ol: { base: "my-0 marker:text-inherit [*+&]:mt-[1em]" },
            li: { base: "my-0 ps-0 leading-[inherit] [&+li]:mt-[0.4em]" },
            a: {
                base: "border-0 font-[inherit] text-highlighted underline underline-offset-[0.2em] wrap-anywhere",
            },
            table: { slots: { root: "my-0 [*+&]:mt-[1em]" } },
        },
    },
});
