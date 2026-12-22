import { BOOK_FIELDS } from "#layers/catalog/shared/constants";
import type { Directory } from "~/types/Directory";
import type { DirectoryBook } from "~/types/DirectoryBook";
import type { DirectoryPerson } from "~/types/DirectoryPerson";

const FEATURED = 6;

type Portrayed = DirectoryPerson & Required<Pick<DirectoryPerson, "portrait">>;

const isPortrayed = (person: DirectoryPerson): person is Portrayed => Boolean(person.portrait);

/** The protagonists page's search, book filter and order, kept in the URL as `q`, `libro` and `orden`. */
export const useDirectoryBrowse = (directory: Ref<Directory | null | undefined>) => {
    const { t } = useI18n();
    const { state, set } = useQueryState(["q", "libro", "orden"] as const);

    const people = computed(() => directory.value?.people ?? []);
    const books = computed(() => directory.value?.books ?? []);

    const query = computed({
        get: () => state.value.q ?? "",
        set: (value: string) => void set({ q: value.trim() ? value : undefined }),
    });

    const searched = computed(() => {
        const term = normalizeText(query.value.trim());

        return term
            ? people.value.filter(({ name, role }) =>
                  normalizeText(`${name} ${role ?? ""}`).includes(term),
              )
            : people.value;
    });

    const found = computed(() => {
        const { libro } = state.value;

        return libro
            ? searched.value.filter((person) => person.books.includes(libro))
            : searched.value;
    });

    const inBook = (list: DirectoryPerson[], slug: string): DirectoryPerson[] =>
        list.filter((person) => person.books.includes(slug));

    const label = (book: DirectoryBook, count: number): string =>
        [
            book.series && t(`libro.series.${book.series}`),
            book.number && `${t("books.number")} ${book.number}`,
            t("shelf.people", count),
        ]
            .filter(Boolean)
            .join(" · ");

    const shelves = computed(() =>
        BOOK_FIELDS.map((field) => ({
            field,
            label: t(`fields.${field}`),
            books: books.value
                .filter((book) => book.field === field)
                .map((book) => {
                    const count = inBook(searched.value, book.slug).length;

                    return { ...book, count, on: state.value.libro === book.slug };
                })
                .filter(({ count, on }) => count || on),
        })).filter((group) => group.books.length),
    );

    const selected = computed(() => {
        const book = books.value.find(({ slug }) => slug === state.value.libro);

        return book && { ...book, label: label(book, found.value.length) };
    });

    const chips = computed(() => [
        ...(state.value.q ? [{ label: `«${state.value.q}»`, clear: { q: undefined } }] : []),
        ...(selected.value ? [{ label: selected.value.title, clear: { libro: undefined } }] : []),
    ]);

    const byBook = computed(() => state.value.orden === "libro");

    const featured = computed(() =>
        state.value.q
            ? []
            : found.value
                  .filter(isPortrayed)
                  .sort((a, b) => (a.featured ?? 0) - (b.featured ?? 0))
                  .slice(0, FEATURED),
    );

    const groups = computed(() =>
        books.value
            .map((book) => {
                const inside = inBook(found.value, book.slug);

                return { book, people: inside, label: label(book, inside.length) };
            })
            .filter((group) => group.people.length),
    );

    return {
        state,
        set,
        query,
        found,
        shelves,
        selected,
        chips,
        byBook,
        featured,
        groups,
        total: computed(() => people.value.length),
    };
};
