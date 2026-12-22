import { defineNitroPlugin } from "nitropack/runtime";
import { PENDING_CLICK } from "./pendingClick";

const ENTRY_SCRIPT = /<script(?=[^>]*\stype="module")[^>]*\ssrc="([^"]+)"[^>]*><\/script>/;

interface EventSource {
    addEventListener(
        type: string,
        listener: (event: { target: unknown; preventDefault(): void }) => void,
        options?: object,
    ): void;
}

declare const window: EventSource & Record<string, unknown>;
declare const document: {
    head: { append(node: object): void };
    createElement(tag: "script"): { type: string; crossOrigin: string; src: string };
};

const loadEntryOnLoadOrIntent = (src: string, pendingClick: string): void => {
    const controller = new AbortController();
    const once = { capture: true, once: true, passive: true, signal: controller.signal };

    const start = (): void => {
        if (controller.signal.aborted) return;
        controller.abort();

        const script = document.createElement("script");

        script.type = "module";
        script.crossOrigin = "";
        script.src = src;
        document.head.append(script);
    };

    window.addEventListener("load", start, { signal: controller.signal });

    for (const type of ["pointerdown", "keydown", "touchstart"]) {
        window.addEventListener(type, start, once);
    }

    window.addEventListener(
        "click",
        (event) => {
            const control = (event.target as { closest?(selector: string): unknown })?.closest?.(
                "button, [role=button], summary",
            );

            if (!control || window[pendingClick] !== undefined) return;

            // A `<summary>` would otherwise toggle twice and a submit button submit before the replay
            event.preventDefault();
            window[pendingClick] = control;
        },
        { capture: true },
    );
};

const NONCE = /\snonce="([^"]*)"/;

const toInlineScript = (
    nonce: string | undefined,
    fn: (...args: string[]) => void,
    ...args: string[]
): string => {
    const attributes = nonce === undefined ? "" : ` nonce="${nonce}"`;

    return `<script${attributes}>(${fn.toString()})(${args.map((arg) => JSON.stringify(arg)).join(",")})</script>`;
};

const deferHydration = (headChunk: string): string =>
    headChunk.replace(ENTRY_SCRIPT, (tag, src: string) =>
        toInlineScript(NONCE.exec(tag)?.[1], loadEntryOnLoadOrIntent, src, PENDING_CLICK),
    );

// Nuxt's renderer adds this hook to Nitro's types, in a package this one doesn't depend on
interface RenderHooks {
    hook(name: "render:html", fn: (html: { head: string[] }) => void): void;
}

export default defineNitroPlugin((nitroApp) => {
    (nitroApp.hooks as unknown as RenderHooks).hook("render:html", (html) => {
        html.head = html.head.map(deferHydration);
    });
});
