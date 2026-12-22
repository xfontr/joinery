import { refDebounced } from "@vueuse/core";
import { BOOK_FIELDS } from "#layers/catalog/shared/constants";
import type { Directory } from "~/types/Directory";
import type { DirectoryPerson } from "~/types/DirectoryPerson";

const FEATURED = 6;
// Long enough to skip the keystrokes of a word, short enough to feel live
const SEARCH_DELAY_MS = 200;

type Portrayed = DirectoryPerson & Required<Pick<DirectoryPerson, "portrait">>;

const isPortrayed = (person: DirectoryPerson): person is Portrayed => Boolean(person.portrait);

const inBook = (list: DirectoryPerson[], slug: string): DirectoryPerson[] =>
    list.filter((person) => person.books.includes(slug));

/** The book filter's shelves by field, each book with how many of the search's people it holds. */
const useBookShelves = (
    books: Ref<Directory["books"]>,
    searched: Ref<DirectoryPerson[]>,
    libro: () => string | undefined,
) => {
    const { t } = useI18n();

    return computed(() =>
        BOOK_FIELDS.map((field) => ({
            field,
            label: t(`fields.${field}`),
            books: books.value
                .filter((book) => book.field === field)
                .map((book) => ({
                    ...book,
                    count: inBook(searched.value, book.slug).length,
                    on: libro() === book.slug,
                }))
                .filter(({ count, on }) => count || on),
        })).filter((group) => group.books.length),
    );
};

/** What the search field shows, written to the URL once typing pauses and read back when it changes. */
const useTypedQuery = (current: () => string, write: (q: string | undefined) => unknown) => {
    const query = ref("");
    const typed = refDebounced(query, SEARCH_DELAY_MS);

    watch(
        current,
        (q) => {
            if (q !== query.value.trim()) query.value = q;
        },
        { immediate: true },
    );

    watch(typed, (value) => {
        const q = value.trim() || undefined;

        if (q !== (current() || undefined)) void write(q);
    });

    return query;
};

/** The protagonists page's search, book filter and order, kept in the URL as `q`, `libro` and `orden`. */
export const useDirectoryBrowse = (directory: Ref<Directory | null | undefined>) => {
    const bookLabel = useBookLabel();
    const { state, set } = useQueryState(["q", "libro", "orden"] as const);

    const people = computed(() => directory.value?.people ?? []);
    const books = computed(() => directory.value?.books ?? []);

    const query = useTypedQuery(
        () => state.value.q ?? "",
        (q) => set({ q }),
    );

    const searched = usePeopleSearch(people, () => state.value.q ?? "");

    const found = computed(() => {
        const { libro } = state.value;

        return libro
            ? searched.value.filter((person) => person.books.includes(libro))
            : searched.value;
    });

    const shelves = useBookShelves(books, searched, () => state.value.libro);

    const selected = computed(() => {
        const book = books.value.find(({ slug }) => slug === state.value.libro);

        return book && { ...book, label: bookLabel(book, found.value.length) };
    });

    const chips = computed(() => [
        ...(state.value.q ? [{ label: `«${state.value.q}»`, clear: { q: undefined } }] : []),
        ...(selected.value ? [{ label: selected.value.title, clear: { libro: undefined } }] : []),
    ]);

    const byBook = computed(() => state.value.orden === "libro");

    const featured = computed(() =>
        state.value.q ? [] : found.value.filter(isPortrayed).sort(byFeatured).slice(0, FEATURED),
    );

    const groups = computed(() =>
        books.value
            .map((book) => {
                const inside = inBook(found.value, book.slug);

                return { book, people: inside, label: bookLabel(book, inside.length) };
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
