/** The CLI prints this message without a stack trace for expected user-facing failures. */
export class ExpectedError extends Error {}

/** Whether a filesystem call failed only because the path doesn't exist. */
export const isMissing = (error: unknown): boolean =>
    (error as NodeJS.ErrnoException | null)?.code === "ENOENT";

/** Runs `read`, answering `fallback` when its path doesn't exist and rethrowing anything else. */
export const unlessMissing = <T>(read: () => T, fallback: T): T => {
    try {
        return read();
    } catch (error) {
        if (isMissing(error)) return fallback;
        throw error;
    }
};

/** A prompt answered with Ctrl+C or escape. Not a failure: `run` reports it and exits 0. */
export class CancelledError extends Error {}
