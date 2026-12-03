import { withSetup } from "@joinery/configs/vitest/utils/nuxt";
import { describe, expect, it } from "vitest";

// The app's own messages, so a reworded string never fails a spec
const t = (key: string, params: Record<string, unknown> = {}) => useNuxtApp().$i18n.t(key, params);

describe("useWhatsApp", () => {
    it("opens the chat with the appointment request typed, escaped so its spaces and accents survive", async () => {
        const { value } = await withSetup(() => useWhatsApp());

        const url = new URL(value.value);

        expect([url.origin + url.pathname, url.searchParams.get("text")]).toEqual([
            "https://wa.me/34696444088",
            t("contact.whatsappText"),
        ]);
    });
});
