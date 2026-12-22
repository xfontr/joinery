import pLimit from "p-limit";

interface Paged<T> {
    items: T[];
    totalPages: number;
}

// Shared across every listing: the WordPress host queues or throttles a burst of parallel requests
const wordpress = pLimit(4);

export const readAllPages = async <T>(fetchPage: (page: number) => Promise<Paged<T>>) => {
    const first = await wordpress(() => fetchPage(1));

    const rest = await Promise.all(
        Array.from({ length: first.totalPages - 1 }, (_, index) =>
            wordpress(() => fetchPage(index + 2)),
        ),
    );

    return [first, ...rest].flatMap(({ items }) => items);
};
