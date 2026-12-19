import { createT, readMessages } from "@joinery/configs/playwright/utils/i18n";

/** Every message the app renders, read from the same file the build bundles. */
export const MESSAGES = readMessages(new URL("../i18n/locales/es-ES.json", import.meta.url));

/** The app's copy by key, so a spec names a control by what it is rather than how it is worded. */
export const t = createT(MESSAGES);
