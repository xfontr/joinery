import { serveEndpoint, slotStub } from "@joinery/configs/vitest/utils/nuxt";
import { createError, readBody } from "h3";
import { vi } from "vitest";

/** A `FormChallenge` stand-in whose `challenge` sends straight away with the token `tok`. */
export const passingChallenge = () => {
    const challenge = vi.fn((send: (token: string) => Promise<unknown>) => send("tok"));

    return { challenge, FormChallenge: slotStub({ challenge }) };
};

/** Answers `endpoint` with `respond` and collects every JSON body posted to it. */
export const serveForm = (endpoint: string, respond: (call: number) => unknown = () => ({})) => {
    const received: unknown[] = [];

    serveEndpoint(endpoint, async (event) => {
        received.push(await readBody(event));

        return respond(received.length);
    });

    return received;
};

/** A `respond` that refuses the post the way the server would. */
export const rejectWith = (statusCode: number, data?: unknown) => () => {
    throw createError({ statusCode, data });
};
