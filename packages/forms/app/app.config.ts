export default defineAppConfig({
    forms: {
        // An app restyles the panel by overriding these in its own app.config
        successPanel: {
            root: "flex flex-col items-start gap-4 rounded-md border border-default bg-default p-6 md:p-8",
            icon: "flex size-11 items-center justify-center rounded-full bg-secondary text-inverted",
            heading: "text-3xl text-highlighted outline-none",
            body: "max-w-prose",
        },
    },
});
