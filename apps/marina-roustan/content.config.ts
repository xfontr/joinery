import { defineCollection, defineContentConfig, z } from "@nuxt/content";

const schema = z.object({
    seoTitle: z.string(),
    slug: z.string(),
    date: z.string(),
    updated: z.string(),
    image: z.string().optional(),
    imageWidth: z.number().optional(),
    imageHeight: z.number().optional(),
    /** Set on an entry written in another language than the site's Spanish. */
    lang: z.string().optional(),
});

const yearRows = z.array(z.object({ year: z.string(), text: z.string() }));

export default defineContentConfig({
    collections: {
        posts: defineCollection({ type: "page", source: "posts/*.md", schema }),
        pages: defineCollection({ type: "page", source: "pages/*.md", schema }),
        therapies: defineCollection({
            type: "data",
            source: "therapies.yml",
            schema: z.object({
                concerns: z.array(z.object({ title: z.string(), detail: z.string() })),
                book: z.object({ title: z.string(), image: z.string() }),
            }),
        }),
        about: defineCollection({
            type: "data",
            source: "about.yml",
            schema: z.object({
                portrait: z.string(),
                body: z.array(z.string()),
                credentials: z.array(z.string()),
                work: z.array(z.object({ title: z.string(), text: z.string() })),
                education: yearRows,
                publications: yearRows,
                memberships: z.string(),
                cv: z.string(),
            }),
        }),
    },
});
