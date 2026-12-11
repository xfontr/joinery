export default defineAppConfig({
    ui: {
        colors: {
            primary: "crimson",
            neutral: "ink",
            error: "crimson",
        },
        button: {
            slots: { base: "min-h-11 justify-center font-medium" },
        },
        input: {
            slots: { base: "min-h-11" },
        },
    },
});
