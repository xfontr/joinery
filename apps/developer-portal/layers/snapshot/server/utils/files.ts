import { access } from "node:fs/promises";

/** Whether a filesystem call failed only because the path doesn't exist. */
export const isMissing = (error: unknown): boolean =>
    (error as NodeJS.ErrnoException | null)?.code === "ENOENT";

/** A `.catch` handler: a missing path reads as `fallback`, and any other failure still throws. */
export const ifMissing =
    <T>(fallback: T) =>
    (error: unknown): T => {
        if (isMissing(error)) return fallback;
        throw error;
    };

export const exists = (path: string): Promise<boolean> =>
    access(path).then(() => true, ifMissing(false));
