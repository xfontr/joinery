import { MAX_PER_PAGE } from "@joinery/content";
import pLimit from "p-limit";

interface Paged<T> {
    items: T[];
    totalPages: number;
}

// Shared across every listing: the WordPress host queues or throttles a burst of parallel requests
const wordpress = pLimit(4);

// A page carries its whole Elementor markup, and the host answers 500 to 30 or more of them at once
const PAGES_PER_REQUEST = 10;

/** How many entries of a resource one WordPress list request asks for. */
export const perPageFor = (resource: string): number =>
    resource === "pages" ? PAGES_PER_REQUEST : MAX_PER_PAGE;

export const readAllPages = async <T>(fetchPage: (page: number) => Promise<Paged<T>>) => {
    const first = await wordpress(() => fetchPage(1));

    const rest = await Promise.all(
        Array.from({ length: first.totalPages - 1 }, (_, index) =>
            wordpress(() => fetchPage(index + 2)),
        ),
    );

    return [first, ...rest].flatMap(({ items }) => items);
};
