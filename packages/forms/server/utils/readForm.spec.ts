import * as v from "valibot";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { stubNitro } from "@joinery/configs/vitest/utils/nitro";
import { assertForm } from "./assertForm";

const nitro = vi.hoisted(() => ({
    body: vi.fn(),
    formData: vi.fn(),
    contentType: vi.fn<() => string | undefined>(),
    assertChallenge: vi.fn(),
}));

vi.stubGlobal("assertForm", assertForm);
vi.stubGlobal("assertChallenge", nitro.assertChallenge);
stubNitro();
vi.stubGlobal("readBody", nitro.body);
vi.stubGlobal("readFormData", nitro.formData);
vi.stubGlobal("getRequestHeader", nitro.contentType);

const { readForm } = await import("./readForm");

const schema = v.object({ name: v.pipe(v.string("required"), v.trim(), v.nonEmpty("required")) });

beforeEach(() => {
    vi.clearAllMocks();
    nitro.assertChallenge.mockResolvedValue(undefined);
    nitro.contentType.mockReturnValue("application/json");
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

    it("reads a multipart body with its file and its booleans as useFormPost sent them", async () => {
        const file = new File(["x"], "draft.pdf");
        const form = new FormData();
        form.append("name", "Lucía");
        form.append("consent", "true");
        form.append("file", file);
        form.append("token", "tok");
        nitro.contentType.mockReturnValue("multipart/form-data; boundary=x");
        nitro.formData.mockResolvedValue(form);
        const multipart = v.object({ name: v.string(), consent: v.literal(true), file: v.file() });

        await expect(readForm({} as never, multipart)).resolves.toEqual({
            name: "Lucía",
            consent: true,
            file: expect.objectContaining({ name: "draft.pdf" }),
        });
        expect(nitro.assertChallenge).toHaveBeenCalledWith({}, "tok");
    });

    it("reads an empty body as no fields rather than failing on `null`", async () => {
        nitro.body.mockResolvedValue(null);

        await expect(readForm({} as never, schema)).rejects.toMatchObject({ statusCode: 422 });
        expect(nitro.assertChallenge).toHaveBeenCalledWith({}, undefined);
    });
});
