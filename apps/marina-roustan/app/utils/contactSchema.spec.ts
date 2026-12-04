import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { contactSchema } from "./contactSchema";

const schema = contactSchema((issue) => issue);

const VALID = {
    name: " Lucía Pérez ",
    reach: " lucia@ejemplo.es ",
    message: "",
    consent: true,
};

const issues = (input: Record<string, unknown>) =>
    v.safeParse(schema, input).issues?.map((issue) => [v.getDotPath(issue), issue.message]);

describe("contact schema", () => {
    it("trims the fields, so a pasted space never fails or reaches the inbox", () => {
        expect(v.parse(schema, VALID)).toEqual({
            name: "Lucía Pérez",
            reach: "lucia@ejemplo.es",
            message: "",
            consent: true,
        });
    });

    it.each([
        ["an email", "lucia@ejemplo.es"],
        ["a Spanish mobile with spaces", "696 444 088"],
        ["a landline with the country code", "+34 932 123 456"],
        ["a foreign number", "+44 20 7946 0958"],
    ])("takes %s as a way to reach the reader", (_, reach) => {
        expect(issues({ ...VALID, reach })).toBeUndefined();
    });

    it.each([
        ["a blank name", { name: "   " }, "name", "required"],
        ["no way to reach the reader", { reach: "   " }, "reach", "required"],
        ["a number too short to dial", { reach: "6964" }, "reach", "invalid"],
        ["an address with no domain", { reach: "lucia@" }, "reach", "invalid"],
        ["a name past 245 characters", { name: "a".repeat(246) }, "name", "long"],
        ["a message past 5,000 characters", { message: "a".repeat(5001) }, "message", "long"],
        ["consent left unticked", { consent: false }, "consent", "required"],
    ])("rejects %s with the issue the caller words", (_, change, field, issue) => {
        expect(issues({ ...VALID, ...change })).toEqual([[field, issue]]);
    });
});
