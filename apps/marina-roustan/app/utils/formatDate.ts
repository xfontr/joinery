// The English copy is British, so its dates are too
const TAGS: Record<string, string> = { en: "en-GB" };

/** A content date as readers of `locale` write it, such as "24 de mayo de 2020" or "24 May 2020". */
export const formatDate = (date: string, locale = "es") =>
    new Intl.DateTimeFormat(TAGS[locale] ?? locale, {
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(new Date(date));
