export default defineAppConfig({
    forms: {
        successPanel: {
            root: "flex flex-col items-start gap-4 rounded-sm border border-secondary-200 bg-secondary-50 p-6 md:p-8",
            icon: "flex size-11 items-center justify-center rounded-full bg-secondary-600 text-inverted",
            heading: "font-serif text-h3 text-highlighted outline-none",
            body: "max-w-measure font-serif text-base/relaxed text-toned",
        },
    },
    repository: "https://github.com/xfontr/joinery/tree/master/apps/huella-legal",
});
