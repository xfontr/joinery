import { describe, expect, it } from "vitest";
import { menuPan, navigationPan } from "./strip";

describe("navigationPan", () => {
    it.each([
        ["/", "/contact", ["back"]],
        ["/contact", "/", ["forward"]],
        ["/editorial", "/contact", ["back"]],
        ["/editorial", "/editorial/siesta", ["forward"]],
        ["/editorial/siesta", "/editorial", ["back"]],
    ])("pans %s to %s the way the strip runs", (from, to, pan) => {
        expect(navigationPan(from, to, false)).toEqual(pan);
    });

    it("crossfades between two genres, which sit side by side on the strip", () => {
        expect(navigationPan("/editorial", "/work", false)).toEqual([]);
    });

    it("leaves from the menu when it is open, so picking a genre pans forward even from a project", () => {
        expect(navigationPan("/work/vogue-italia", "/editorial", true)).toEqual(["forward"]);
        expect(navigationPan("/editorial", "/", true)).toEqual(["back"]);
    });
});

describe("menuPan", () => {
    it.each([
        ["/contact", ["forward"], ["back"]],
        ["/", ["forward"], ["back"]],
        ["/editorial", ["back"], ["forward"]],
        ["/editorial/siesta", ["back"], ["forward"]],
    ])(
        "opens over %s from the menu's side of it and closes the other way",
        (path, opening, closing) => {
            expect(menuPan(path, true)).toEqual(opening);
            expect(menuPan(path, false)).toEqual(closing);
        },
    );
});
