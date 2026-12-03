const LONG = new Intl.DateTimeFormat("es", { day: "numeric", month: "long", year: "numeric" });

/** A content date as Spanish readers write it, such as "24 de mayo de 2020". */
export const formatDate = (date: string) => LONG.format(new Date(date));
