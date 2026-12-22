import type { BookSeries } from "#layers/catalog/shared/types/BookSeries";

interface Labelled {
    series?: BookSeries;
    number?: string;
}

/** "Testimonios para la Historia · Nº 7 · 24 protagonistas", leaving out whatever a book lacks. */
export const useBookLabel = () => {
    const { t } = useI18n();

    return ({ series, number }: Labelled, count?: number): string =>
        [
            series && t(`libro.series.${series}`),
            number && `${t("books.number")} ${number}`,
            count !== undefined && t("shelf.people", count),
        ]
            .filter(Boolean)
            .join(" · ");
};
