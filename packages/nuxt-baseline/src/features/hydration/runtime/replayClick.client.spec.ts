import { afterEach, describe, expect, it, vi } from "vitest";

interface Control {
    isConnected: boolean;
    click: () => void;
}

vi.mock("#app", () => ({ defineNuxtPlugin: (plugin: unknown) => plugin }));

const slot: { __pendingClick?: Control | null } = {};

vi.stubGlobal("window", slot);

const plugin = (await import("./replayClick.client")).default;

const hydrate = () => {
    let resolve = () => {};
    const nuxtApp = {
        hooks: { hookOnce: (_name: string, fn: () => void) => (resolve = fn) },
    };

    (plugin as unknown as (nuxtApp: unknown) => void)(nuxtApp);
    resolve();
};

// A control the reader pressed, still on the page until `remove()`
const pressed = () => {
    const onClick = vi.fn();
    const button = {
        isConnected: true,
        click: onClick,
        remove: () => (button.isConnected = false),
    };

    slot.__pendingClick = button;

    return { button, onClick };
};

afterEach(() => {
    delete slot.__pendingClick;
});

describe("the click replay plugin", () => {
    it("clicks the control the reader pressed before hydration, once the app can answer", () => {
        const { onClick } = pressed();

        hydrate();

        expect(onClick).toHaveBeenCalledOnce();
    });

    it("leaves a control alone that left the page while the app hydrated", () => {
        const { button, onClick } = pressed();
        button.remove();

        hydrate();

        expect(onClick).not.toHaveBeenCalled();
    });

    it("closes the slot, so the loader stops keeping clicks the app already answers", () => {
        hydrate();

        expect(slot.__pendingClick).toBeNull();
    });
});
