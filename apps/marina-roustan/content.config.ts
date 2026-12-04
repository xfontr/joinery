import { defineCollection, defineContentConfig, z } from "@nuxt/content";

const schema = z.object({
    seoTitle: z.string(),
    slug: z.string(),
    date: z.string(),
    updated: z.string(),
    image: z.string().optional(),
    imageWidth: z.number().optional(),
    imageHeight: z.number().optional(),
});

export default defineContentConfig({
    collections: {
        posts: defineCollection({ type: "page", source: "posts/*.md", schema }),
        pages: defineCollection({ type: "page", source: "pages/*.md", schema }),
    },
});
