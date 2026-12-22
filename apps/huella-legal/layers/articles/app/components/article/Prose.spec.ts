import { serveEndpoint } from "@joinery/configs/vitest/utils/nuxt";
import { fakeAsset } from "@joinery/content/testing";
import { mountSuspended } from "@nuxt/test-utils/runtime";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ArticleProse from "./Prose.vue";
import type { LawArticle } from "#layers/articles/server/mappers/lawArticle";

const PROPS = {
    lead: "<p>El deber de <em>cuidado</em>.</p>",
    html: '<h2 id="la-culpa">La culpa</h2><p>Sigue el cuerpo.</p>',
};

describe("article prose", () => {
    it("renders the lead and the body as the mapper's HTML, not as escaped text", async () => {
        const wrapper = await mountSuspended(ArticleProse, { props: PROPS });

        expect(wrapper.find("em").text()).toBe("cuidado");
        expect(wrapper.find("h2#la-culpa").exists()).toBe(true);
    });

    it("places the image between the lead and the body", async () => {
        const image = fakeAsset();
        const wrapper = await mountSuspended(ArticleProse, { props: { ...PROPS, image } });

        const children = [...wrapper.element.children].map((child) => child.tagName);

        expect(children).toEqual(["DIV", "FIGURE", "DIV"]);
        expect(wrapper.find("img").attributes()).toMatchObject({ src: image.url, alt: image.alt });
    });

    it("asks for the image at its 16:9 frame, so the CDN crops what the frame would hide", async () => {
        const image = fakeAsset({ width: 1600, height: 1200 });
        const wrapper = await mountSuspended(ArticleProse, { props: { ...PROPS, image } });

        expect(wrapper.find("img").attributes()).toMatchObject({ width: "1600", height: "900" });
    });

    it("leaves out the figure for an article without an image", async () => {
        const wrapper = await mountSuspended(ArticleProse, { props: PROPS });

        expect(wrapper.find("figure").exists()).toBe(false);
    });
});

describe("law citations", () => {
    const LAW: LawArticle = {
        law: "Código Civil",
        title: "Artículo 1902",
        paragraphs: ["El que causa daño a otro está obligado a repararlo."],
        inForceSince: "1889-08-16T12:00:00Z",
        url: "https://www.boe.es/buscar/act.php?id=BOE-A-1889-4763#art1902",
    };

    const mountCitation = () =>
        mountSuspended(ArticleProse, {
            props: {
                lead: "",
                html: `<p>El <a href="${LAW.url}" target="_blank" data-law="BOE-A-1889-4763/art1902">artículo 1902</a>.</p>`,
            },
            attachTo: document.body,
        });

    const card = () => document.querySelector('[role="dialog"]')?.textContent ?? "";

    const tap = (target: Element, pointerType: string): MouseEvent => {
        const click = new MouseEvent("click", { bubbles: true, cancelable: true });

        target.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, pointerType }));
        target.dispatchEvent(click);

        return click;
    };

    beforeEach(() => {
        clearNuxtData();
        serveEndpoint("/api/laws/BOE-A-1889-4763/art1902", () => LAW);
    });

    it("shows the law's text on hover and puts it away when the pointer leaves", async () => {
        const wrapper = await mountCitation();
        const link = wrapper.find("a").element;

        link.dispatchEvent(
            new PointerEvent("pointerover", { bubbles: true, pointerType: "mouse" }),
        );
        await vi.waitFor(() => expect(card()).toContain(LAW.paragraphs[0]));

        link.dispatchEvent(new PointerEvent("pointerout", { bubbles: true, pointerType: "mouse" }));
        await vi.waitFor(() => expect(card()).toBe(""));

        wrapper.unmount();
    });

    it("opens the card on a tap instead of leaving, since a finger can't hover", async () => {
        const wrapper = await mountCitation();

        expect(tap(wrapper.find("a").element, "touch").defaultPrevented).toBe(true);
        await vi.waitFor(() => expect(card()).toContain(LAW.title));

        wrapper.unmount();
    });

    it("lets a mouse click through to the BOE", async () => {
        const wrapper = await mountCitation();

        expect(tap(wrapper.find("a").element, "mouse").defaultPrevented).toBe(false);

        wrapper.unmount();
    });
});
