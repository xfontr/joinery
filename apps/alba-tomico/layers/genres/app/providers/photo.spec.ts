import { describe, expect, it } from "vitest";
import photo from "./photo";

const SRC = "https://ik.imagekit.io/alba/work/one.jpg";

const urlFor = (modifiers: Record<string, unknown>) =>
    photo().getImage(SRC, { modifiers }, {} as never).url;

describe("photo provider", () => {
    // The owner's exports are already compressed, and a full-size rendition only adds bytes
    it("serves the file itself for a rendition at least as wide as it", () => {
        expect(urlFor({ width: 2800, sourceWidth: 2800 })).toBe(SRC);
        expect(urlFor({ width: 2880, sourceWidth: 2800 })).toBe(SRC);
    });

    it("asks ImageKit for a rendition narrower than the file", () => {
        expect(urlFor({ width: 1400, sourceWidth: 2800 })).toContain("w-1400");
    });

    it("still asks ImageKit for a blurred one, whatever its width", () => {
        expect(urlFor({ width: 2800, sourceWidth: 2800, blur: 10 })).not.toBe(SRC);
    });

    it("never sends the source width on to ImageKit", () => {
        expect(urlFor({ width: 1400, sourceWidth: 2800 })).not.toContain("2800");
    });
});
