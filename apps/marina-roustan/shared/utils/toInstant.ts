const MADRID = new Intl.DateTimeFormat("en", {
    timeZone: "Europe/Madrid",
    timeZoneName: "longOffset",
});

/** A content date, written as Madrid wall-clock time, as the instant it names in any build zone. */
export const toInstant = (date: string): Date => {
    const asUtc = new Date(`${date}Z`);
    const offset = MADRID.formatToParts(asUtc).find(({ type }) => type === "timeZoneName")?.value;
    const match = /GMT([+-])(\d{2}):?(\d{2})?/.exec(offset ?? "");
    const minutes = match ? Number(match[2]) * 60 + Number(match[3] ?? 0) : 0;
    const shift = match?.[1] === "-" ? -minutes : minutes;

    return new Date(asUtc.getTime() - shift * 60_000);
};
