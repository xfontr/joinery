import type { H3Event } from "h3";

interface Answer {
    success: boolean;
    "error-codes"?: string[];
}

// Cloudflare's codes for a secret that is unset or wrong: our misconfiguration, not the reader's.
const SECRET_ERRORS = new Set(["missing-input-secret", "invalid-input-secret"]);

/** Throws unless Cloudflare accepts the token: `403` when it refuses, `500` when our secret is wrong, `502` when it can't answer. */
export const assertChallenge = async (event: H3Event, token: string | undefined): Promise<void> => {
    // siteverify answers some refusals with a 400, which `$fetch` throws with the body as `data`
    const answer: Answer = await verifyTurnstileToken(token ?? "", event).catch(
        (cause: unknown) => {
            const answered = (cause as { data?: Partial<Answer> }).data;

            if (typeof answered?.success !== "boolean")
                throw createError({
                    statusCode: 502,
                    statusMessage: "Turnstile is unavailable",
                    cause,
                });

            return answered as Answer;
        },
    );

    if (answer.success) return;

    if (answer["error-codes"]?.some((code) => SECRET_ERRORS.has(code)))
        throw createError({
            statusCode: 500,
            statusMessage: "NUXT_TURNSTILE_SECRET_KEY is missing or wrong",
            cause: answer,
        });

    throw createError({ statusCode: 403, statusMessage: "Challenge failed", cause: answer });
};
