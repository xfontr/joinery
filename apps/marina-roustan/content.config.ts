import { defineCollection, defineContentConfig, z } from "@nuxt/content";

const madridTime = z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/);

const schema = z.object({
    seoTitle: z.string(),
    slug: z.string(),
    date: madridTime,
    updated: madridTime,
    image: z.string().optional(),
    imageWidth: z.number().optional(),
    imageHeight: z.number().optional(),
});

const postSchema = schema.extend({
    /** Named only on a post written in another language than the site's Spanish. */
    lang: z.enum(["es", "en"]).default("es"),
});

const yearRows = z.array(z.object({ year: z.string(), text: z.string() }));

export default defineContentConfig({
    collections: {
        posts: defineCollection({ type: "page", source: "posts/*.md", schema: postSchema }),
        pages: defineCollection({ type: "page", source: "pages/*/*.md", schema }),
        home: defineCollection({
            type: "data",
            source: "*/home.yml",
            schema: z.object({
                areas: z.array(z.object({ title: z.string(), body: z.string() })),
                services: z.array(
                    z.object({
                        title: z.string(),
                        lead: z.string(),
                        body: z.string(),
                        image: z.string(),
                    }),
                ),
                testimonials: z.array(
                    z.object({ name: z.string(), lang: z.string(), text: z.string() }),
                ),
            }),
        }),
        therapies: defineCollection({
            type: "data",
            source: "*/therapies.yml",
            schema: z.object({
                concerns: z.array(
                    // `anchor` is the id old links and `_redirects` point at, so a retitle keeps it
                    z.object({ title: z.string(), anchor: z.string(), detail: z.string() }),
                ),
                book: z.object({ title: z.string(), image: z.string() }),
            }),
        }),
        about: defineCollection({
            type: "data",
            source: "*/about.yml",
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
