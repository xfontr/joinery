import { fakeAuthor, fakeEntry, fakeTerm, type WordpressContent } from "@joinery/content/testing";

const CATEGORY = fakeTerm();

const POSTS = Array.from({ length: 3 }, () =>
    fakeEntry({ terms: [CATEGORY], authors: [fakeAuthor()] }),
);

export const CONTENT: WordpressContent = {
    posts: POSTS,
    pages: [],
    categories: [CATEGORY],
    tags: [],
};
