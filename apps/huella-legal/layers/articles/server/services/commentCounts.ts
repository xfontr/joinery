import type { H3Event } from "h3";
import type { ArticleSummary } from "#layers/articles/shared/types/ArticleSummary";
import { listCommentedPosts } from "#layers/articles/server/adapters/wordpress";
import { defineArticlesCache } from "#layers/articles/server/utils/defineArticlesCache";

const getCommentCounts = defineArticlesCache(
    "comment-counts",
    async (event: H3Event): Promise<Record<string, number>> => {
        const counts: Record<string, number> = {};

        for (const post of await listCommentedPosts(event)) counts[post] = (counts[post] ?? 0) + 1;

        return counts;
    },
    () => "comments",
);

/** Puts each post's comment count on its summary; a failed count leaves the cards without one. */
export const withCommentCounts = async (
    event: H3Event,
    summaries: ArticleSummary[],
): Promise<ArticleSummary[]> => {
    // eslint-disable-next-line joinery/no-silent-catch -- counts are decoration; a failing comments API must not take the article list down
    const counts = await getCommentCounts(event).catch((): Record<string, number> => ({}));

    return summaries.map((summary) => {
        const commentCount = counts[summary.id];

        return commentCount ? { ...summary, commentCount } : summary;
    });
};
