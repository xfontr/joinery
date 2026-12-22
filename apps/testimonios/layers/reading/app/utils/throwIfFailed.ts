import type { NuxtError } from "#app";

/** Turns a failed content read into the page's own error, with the read's status. */
export const throwIfFailed = (error: Ref<NuxtError | null | undefined>): void => {
    if (!error.value) return;

    // The server renders the error page either way, and Nitro logs every fatal error it serves
    throw createError({
        status: error.value.status,
        statusText: error.value.statusText,
        fatal: import.meta.client,
    });
};
