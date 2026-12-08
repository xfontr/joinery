import { defineNuxtPlugin } from "#app";
import { PENDING_CLICK } from "./pendingClick";

interface Control {
    isConnected: boolean;
    click(): void;
}

declare const window: Record<string, Control | null | undefined>;

export default defineNuxtPlugin((nuxtApp) => {
    nuxtApp.hooks.hookOnce("app:suspense:resolve", () => {
        const control = window[PENDING_CLICK];

        window[PENDING_CLICK] = null;

        if (control?.isConnected) control.click();
    });
});
