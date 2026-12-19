import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const CONFIG_FILE = /[/\\]eslint\.config\.[cm]?[jt]s$/;

/**
 * The directory of the `eslint.config.*` that called the factory, found on the V8 stack the way
 * typescript-eslint infers its own root, or the cwd when none is on it.
 */
export const configRoot = (): string => {
    const limit = Error.stackTraceLimit;
    // eslint-disable-next-line @typescript-eslint/unbound-method -- saved only to be put back, never called
    const prepare = Error.prepareStackTrace;
    Error.stackTraceLimit = Infinity;
    Error.prepareStackTrace = (_, frames) => frames;
    const holder: { stack?: NodeJS.CallSite[] } = {};
    Error.captureStackTrace(holder, configRoot);
    const frames = holder.stack ?? [];
    Error.prepareStackTrace = prepare;
    Error.stackTraceLimit = limit;

    for (const frame of frames) {
        const name = frame.getFileName();
        if (!name) continue;
        const path = name.startsWith("file://") ? fileURLToPath(name) : name;
        if (CONFIG_FILE.test(path)) return dirname(path);
    }

    return process.cwd();
};
