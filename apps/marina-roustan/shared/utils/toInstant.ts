import { fromZonedTime } from "date-fns-tz";

/** A content date, written as Madrid wall-clock time, as the instant it names in any build zone. */
export const toInstant = (date: string): Date => fromZonedTime(date, "Europe/Madrid");
