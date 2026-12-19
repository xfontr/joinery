import { mountSuspended } from "@nuxt/test-utils/runtime";
import { EditorView } from "codemirror";
import { describe, expect, it } from "vitest";
import DiffSource from "./DiffSource.vue";

const BEFORE = "<p>uno</p>\n<p>dos</p>";
const AFTER = "<p>uno</p>\n<p>tres</p>";

const mount = (editable: boolean) =>
    mountSuspended(DiffSource, {
        props: { before: BEFORE, after: AFTER, draft: AFTER, editable },
    });

const editors = (element: Element) =>
    [...element.querySelectorAll<HTMLElement>(".cm-editor")].map((editor) =>
        EditorView.findFromDOM(editor)!,
    );

describe("DiffSource", () => {
    it("hands an edit of the proposed side back as the new draft", async () => {
        const wrapper = await mount(true);
        const [, proposed] = editors(wrapper.element);

        proposed!.dispatch({ changes: { from: 0, insert: "<h2>x</h2>\n" } });

        expect(wrapper.emitted("update:draft")).toEqual([[`<h2>x</h2>\n${AFTER}`]]);
    });

    it("keeps the proposed side read-only when the article can't be edited", async () => {
        const [, proposed] = editors((await mount(false)).element);

        expect(proposed!.contentDOM.getAttribute("contenteditable")).toBe("false");
    });

    it("shows a draft set from outside, such as Discard, in the proposed side", async () => {
        const wrapper = await mount(true);

        await wrapper.setProps({ draft: BEFORE });

        const [, proposed] = editors(wrapper.element);

        expect(proposed!.state.doc.toString()).toBe(BEFORE);
    });
});
