import type { H3Event } from "h3";
import type * as v from "valibot";
import type { FormRequest } from "../../shared/types/FormRequest";

// `useFormPost` sends a multipart boolean as its string, so this turns it back
const fromFormData = (form: FormData): Record<string, unknown> =>
    Object.fromEntries(
        [...form.entries()].map(([name, value]) => [
            name,
            value === "true" || value === "false" ? value === "true" : value,
        ]),
    );

const readFields = async (event: H3Event): Promise<Partial<FormRequest>> => {
    if (getRequestHeader(event, "content-type")?.startsWith("multipart/form-data")) {
        return fromFormData(await readFormData(event).catch(() => new FormData()));
    }

    return (await readBody<Partial<FormRequest> | null>(event)) ?? {};
};

/**
 * A form's fields parsed by `schema`, or `undefined` when a bot filled the honeypot. A multipart
 * body keeps each file as a `File`.
 */
export const readForm = async <S extends v.GenericSchema>(
    event: H3Event,
    schema: S,
): Promise<v.InferOutput<S> | undefined> => {
    const body = await readFields(event);

    if (body.honeypot) return undefined;

    await assertChallenge(event, typeof body.token === "string" ? body.token : undefined);

    return assertForm(schema, body);
};
