import { describe, expect, it } from "vitest";
import { areaLabel } from "./projectAreas.ts";

describe("areaLabel", () => {
    it.each([
        ["apps/huella-legal", "app:huella-legal"],
        ["packages/content", "package:content"],
        ["infrastructure/scripts", "infra:scripts"],
    ])("files %s under %s, the label its issues carry", (root, label) => {
        expect(areaLabel(root)).toBe(label);
    });
});
