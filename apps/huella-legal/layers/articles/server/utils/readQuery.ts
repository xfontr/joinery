import type { H3Event } from "h3";
import * as v from "valibot";

export const pageSchema = v.optional(
    v.pipe(v.string(), v.toNumber(), v.integer(), v.minValue(1)),
    "1",
);

export const notFound = (statusMessage: string, message: string) =>
    createError({ statusCode: 404, statusMessage, message });

/** The request's query string, or a 404 named `statusMessage` when it doesn't fit the schema. */
export const readQuery = <Schema extends v.GenericSchema>(
    event: H3Event,
    schema: Schema,
    statusMessage: string,
): v.InferOutput<Schema> => {
    const result = v.safeParse(schema, getQuery(event));

    if (!result.success) throw notFound(statusMessage, v.summarize(result.issues));

    return result.output;
};
