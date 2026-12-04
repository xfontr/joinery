import * as v from "valibot";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { stubNitro } from "@joinery/configs/vitest/utils/nitro";
import { assertForm } from "./assertForm";

const nitro = vi.hoisted(() => ({ body: vi.fn(), assertChallenge: vi.fn() }));

vi.stubGlobal("assertForm", assertForm);
vi.stubGlobal("assertChallenge", nitro.assertChallenge);
stubNitro();
vi.stubGlobal("readBody", nitro.body);

const { readForm } = await import("./readForm");

const schema = v.object({ name: v.pipe(v.string("required"), v.trim(), v.nonEmpty("required")) });

beforeEach(() => {
    vi.clearAllMocks();
    nitro.assertChallenge.mockResolvedValue(undefined);
});

describe("readForm", () => {
    it("returns the parsed fields once the request's token passes", async () => {
        const event = {} as never;
        nitro.body.mockResolvedValue({ name: " Lucía ", honeypot: "", token: "tok" });

        await expect(readForm(event, schema)).resolves.toEqual({ name: "Lucía" });
        expect(nitro.assertChallenge).toHaveBeenCalledWith(event, "tok");
    });

    it("returns nothing for a filled honeypot, spending no verification", async () => {
        nitro.body.mockResolvedValue({ name: "Lucía", honeypot: "https://spam.test" });

        await expect(readForm({} as never, schema)).resolves.toBeUndefined();
        expect(nitro.assertChallenge).not.toHaveBeenCalled();
    });

    it("checks the challenge before the fields, so a bot learns nothing from a 422", async () => {
        nitro.body.mockResolvedValue({ name: "", honeypot: "", token: "bad" });
        nitro.assertChallenge.mockRejectedValue(Object.assign(new Error(), { statusCode: 403 }));

        await expect(readForm({} as never, schema)).rejects.toMatchObject({ statusCode: 403 });
    });

    it("reads an empty body as no fields rather than failing on `null`", async () => {
        nitro.body.mockResolvedValue(null);

        await expect(readForm({} as never, schema)).rejects.toMatchObject({ statusCode: 422 });
        expect(nitro.assertChallenge).toHaveBeenCalledWith({}, undefined);
    });
});
