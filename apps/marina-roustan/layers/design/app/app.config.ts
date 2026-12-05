export default defineAppConfig({
    ui: {
        colors: {
            primary: "tide",
            secondary: "ochre",
            neutral: "ink",
            error: "danger",
        },
        button: {
            slots: { base: "rounded-full min-h-11 min-w-11" },
        },
        checkbox: {
            slots: { label: "flex min-h-11 items-center" },
        },
        navigationMenu: {
            slots: { link: "min-h-11" },
        },
        input: {
            slots: { base: "min-h-11" },
        },
    },
});
