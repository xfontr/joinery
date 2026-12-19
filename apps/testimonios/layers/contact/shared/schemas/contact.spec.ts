import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { contactSchema } from "./contact";

const schema = contactSchema((issue) => issue);

const SENT = {
    name: "Jordi Puig",
    email: "jordi@ejemplo.es",
    message: "Quisiera aparecer en el próximo volumen.",
    consent: true,
};

const padded = Object.fromEntries(
    Object.entries(SENT).map(([key, value]) => [
        key,
        typeof value === "string" ? ` ${value} ` : value,
    ]),
);

describe("contact schema", () => {
    it("trims the fields, so a pasted space never fails or reaches the inbox", () => {
        expect(v.parse(schema, padded)).toEqual(SENT);
    });

    it.each([
        ["name", "   ", "required"],
        ["name", "a".repeat(246), "long"],
        ["email", " ", "required"],
        ["email", "jordi@", "invalid"],
        ["email", `${"a".repeat(250)}@x.es`, "long"],
        ["message", "  ", "required"],
        ["message", "a".repeat(5001), "long"],
        ["consent", false, "required"],
    ])("refuses %s set to %j as %s", (field, value, issue) => {
        const result = v.safeParse(schema, { ...SENT, [field]: value });

        expect(result.issues?.map((found) => [v.getDotPath(found), found.message])).toEqual([
            [field, issue],
        ]);
    });
});
