export default defineAppConfig({
    ui: {
        colors: {
            primary: "crimson",
            // `@joinery/forms` words its slow-reply notice in it
            secondary: "ink",
            neutral: "ink",
            error: "crimson",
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
                    class: "bg-transparent ring-[1.5px] ring-current hover:bg-inverted hover:text-inverted active:bg-inverted",
                },
            ],
        },
        input: {
            slots: { base: "min-h-11 font-sans" },
        },
        checkbox: {
            slots: { root: "items-center", label: "flex min-h-11 items-center" },
        },
    },
});
