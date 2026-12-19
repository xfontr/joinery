/** A content date as readers of `locale` write it, such as "24 de mayo de 2020" or "24 mai 2020". */
export const formatDate = (date: string, locale = "es") =>
    new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "long",
        year: "numeric",
    }).format(new Date(date));
