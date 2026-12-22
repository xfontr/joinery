export default {
    // tailwind-merge reads the custom type steps in main.css as colours, so `text-caption` next to a
    // colour class was silently dropped from every Nuxt UI `class` and `:ui` override
    twMergeConfig: {
        extend: {
            theme: {
                text: [
                    "index",
                    "numeral",
                    "numeral-mark",
                    "drop-cap",
                    "title",
                    "phone",
                    "figure",
                    "display",
                    "section",
                    "feature",
                    "pull-quote",
                    "quote-mark",
                    "letter",
                    "shelf",
                    "subtitle",
                    "lead",
                    "standfirst",
                    "reading",
                    "wordmark",
                    "quote",
                    "body",
                    "entry",
                    "control",
                    "caption",
                    "meta",
                    "eyebrow",
                    "label",
                ],
                tracking: ["display", "figure", "numeral", "eyebrow"],
            },
        },
    },
};
