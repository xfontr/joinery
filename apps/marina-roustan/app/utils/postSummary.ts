import type { PostsCollectionItem } from "@nuxt/content";

export const POST_SUMMARY_FIELDS = [
    "slug",
    "title",
    "date",
    "description",
    "image",
    "lang",
] as const;

type PostSummaryFields = Pick<PostsCollectionItem, (typeof POST_SUMMARY_FIELDS)[number]>;

/** A post as a card links it, at its WordPress path. */
export const toPostSummary = ({ slug, ...post }: PostSummaryFields) => ({
    ...post,
    path: `/${slug}/`,
});

export type PostSummary = ReturnType<typeof toPostSummary>;
