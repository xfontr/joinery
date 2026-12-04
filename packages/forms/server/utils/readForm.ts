import type { H3Event } from "h3";
import type * as v from "valibot";
import type { FormRequest } from "../../shared/types/FormRequest";

/** A JSON form's fields parsed by `schema`, or `undefined` when a bot filled the honeypot. */
export const readForm = async <S extends v.GenericSchema>(
    event: H3Event,
    schema: S,
): Promise<v.InferOutput<S> | undefined> => {
    const body = (await readBody<Partial<FormRequest> | null>(event)) ?? {};

    if (body.honeypot) return undefined;

    await assertChallenge(event, body.token);

    return assertForm(schema, body);
};
