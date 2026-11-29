import { describe, expect, it, vi } from "vitest";
import { stubNitro } from "@joinery/configs/vitest/utils/nitro";
import type { MenuPhotos } from "../../shared/types/MenuPhotos";
import { scatterItems } from "../../shared/utils/scatterItems";
import { mockBackdrop, mockGenre } from "../adapters/mock";

// Shared utils reach the handler only as Nitro auto-imports
stubNitro();
vi.stubGlobal("scatterItems", scatterItems);

const handler = (await import("./menu.get")).default as unknown as () => MenuPhotos;

describe("GET /api/menu", () => {
    it("carries one cover per project for a genre with projects, never the rest of its photos", () => {
        const { work } = handler();

        expect(work).toHaveLength(mockGenre("work")!.projects.length);
        expect(work.every(({ featured }) => featured)).toBe(true);
    });

    it("carries every photo of a genre with no projects", () => {
        expect(handler().travel).toEqual(mockGenre("travel")!.photos);
    });

    it("carries the landing's photos for the home item", () => {
        expect(handler().home).toEqual(mockBackdrop("home"));
    });
});
