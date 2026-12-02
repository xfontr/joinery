import { withSetup } from "@joinery/configs/vitest/utils/nuxt";
import { afterEach, describe, expect, it, vi } from "vitest";

// A menu item as the card reads it: an element holding its `[data-anchor]`, at `right`, `bottom`
const item = (right = 0, bottom = 0) => {
    const element = document.createElement("li");
    const anchor = document.createElement("span");
    anchor.dataset.anchor = "";
    vi.spyOn(anchor, "getBoundingClientRect").mockReturnValue({ right, bottom } as DOMRect);
    element.append(anchor);

    return { currentTarget: element } as unknown as Event;
};

const mountCard = async () => {
    const { value } = await withSetup(() => useMenuCard());
    vi.useFakeTimers();

    return value;
};

afterEach(() => {
    vi.useRealTimers();
});

describe("useMenuCard", () => {
    it("rests the card at the hovered item's anchor", async () => {
        const card = await mountCard();

        card.show("work", item(300, 200));

        expect(card.place.value.transform).toBe("translate(300px, 200px)");
    });

    it("keeps the card up while the pointer crosses to the next item, gliding it there", async () => {
        const card = await mountCard();

        card.show("work", item());
        card.hide();
        vi.advanceTimersByTime(60);
        card.show("editorial", item());
        vi.advanceTimersByTime(500);

        expect(card.shown.value).toBe("editorial");
        expect(card.gliding.value).toBe(true);
    });

    it("drops the card once the pointer has left every item, so the next one appears in place", async () => {
        const card = await mountCard();

        card.show("work", item());
        card.hide();
        vi.advanceTimersByTime(500);

        expect(card.shown.value).toBeUndefined();

        card.show("travel", item());

        expect(card.gliding.value).toBe(false);
    });
});
