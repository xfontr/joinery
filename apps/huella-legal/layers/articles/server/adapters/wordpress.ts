import type { H3Event } from "h3";
import { readAllPages } from "#layers/articles/server/utils/readAllPages";

const PER_PAGE = 100;
const COMMENTS = "/wp-json/wp/v2/comments";

export interface WordpressComment {
    id: number;
    parent: number;
    author_name: string;
    date_gmt: string;
    content: { rendered: string };
}

const unavailable = (cause: unknown) =>
    createError({ statusCode: 502, statusMessage: "WordPress is unavailable", cause });

const readPage = async <T>(
    event: H3Event,
    path: string,
    query: Record<string, string | number>,
) => {
    const { baseURL } = useRuntimeConfig(event).content.vendor;
    const response = await $fetch
        .raw<T[]>(path, { baseURL, query: { ...query, per_page: PER_PAGE } })
        .catch((cause: unknown) => {
            throw unavailable(cause);
        });

    return {
        items: response._data ?? [],
        totalPages: Number(response.headers.get("x-wp-totalpages") ?? 1),
    };
};

/** Every approved comment on a post, oldest first. */
export const listComments = (event: H3Event, postId: string): Promise<WordpressComment[]> =>
    readAllPages((page) =>
        readPage<WordpressComment>(event, COMMENTS, {
            post: postId,
            page,
            order: "asc",
            _fields: "id,parent,author_name,date_gmt,content",
        }),
    );

/** The post id of every approved comment, once per comment. */
export const listCommentedPosts = async (event: H3Event): Promise<string[]> => {
    const comments = await readAllPages((page) =>
        readPage<{ post: number }>(event, COMMENTS, { page, _fields: "post" }),
    );

    return comments.map(({ post }) => String(post));
};

/** The id of every post WordPress's own search matches, which reads the body too. */
export const listPostsMatching = async (event: H3Event, search: string): Promise<string[]> => {
    const posts = await readAllPages((page) =>
        readPage<{ id: number }>(event, "/wp-json/wp/v2/posts", { search, page, _fields: "id" }),
    );

    return posts.map(({ id }) => String(id));
};

export const isOpenForComments = async (event: H3Event, postId: string): Promise<boolean> => {
    const { baseURL } = useRuntimeConfig(event).content.vendor;
    const post = await $fetch<{ comment_status: string }>(`/wp-json/wp/v2/posts/${postId}`, {
        baseURL,
        query: { _fields: "comment_status" },
    }).catch((cause: unknown) => {
        throw unavailable(cause);
    });

    return post.comment_status === "open";
};
