// @ts-expect-error -- Nuxt's alias, which resolves only inside the booted app this file runs in
import { useNuxtApp } from "#app";
import { beforeEach } from "vitest";

interface I18n {
    locale: { value: string };
    missingWarn: boolean;
    setLocaleMessage: (locale: string, messages: object) => void;
}

// Every `t()` misses unless a spec merges its own messages in a later `beforeEach`, so specs assert
// on keys rather than on copy
beforeEach(() => {
    const { $i18n } = (useNuxtApp as () => { $i18n: I18n })();
    $i18n.setLocaleMessage($i18n.locale.value, {});
    $i18n.missingWarn = false;
});
