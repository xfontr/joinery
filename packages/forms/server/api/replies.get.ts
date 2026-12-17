import * as v from "valibot";
import type { ReplyPace } from "../../shared/types/ReplyPace";

// isoDate checks the shape only; the round trip rejects a day the month doesn't have.
const CalendarDate = v.pipe(
    v.string(),
    v.isoDate(),
    v.check((date) => new Date(`${date}T00:00:00Z`).toISOString().startsWith(date)),
);

const today = (): string =>
    new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date());

export default defineEventHandler((event): ReplyPace => {
    const until = useRuntimeConfig(event).forms.slowRepliesUntil;

    if (!until) return {};

    if (!v.is(CalendarDate, until))
        throw createError({
            statusCode: 500,
            statusMessage: "NUXT_FORMS_SLOW_REPLIES_UNTIL is not a YYYY-MM-DD date",
        });

    return today() <= until ? { slowUntil: until } : {};
});

defineRouteMeta({
    openAPI: {
        tags: ["Forms"],
        summary: "Say until when replies to the site's forms are slower than usual",
        responses: {
            200: { description: "OK, with `slowUntil` only while that day has not passed" },
            500: { description: "The configured date is not `YYYY-MM-DD`" },
        },
    },
});
