import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { contactSchema } from "./contact";

const EMAIL_ONLY = contactSchema((issue) => issue, { acceptsPhone: false, requiresMessage: true });
const PHONE_TOO = contactSchema((issue) => issue, { acceptsPhone: true, requiresMessage: false });

const VALID = {
    name: " Lucía Pérez ",
    reach: " lucia@ejemplo.es ",
    message: " Una pregunta. ",
    consent: true,
};

const issues = (schema: typeof EMAIL_ONLY, input: Record<string, unknown>) =>
    v.safeParse(schema, input).issues?.map((issue) => [v.getDotPath(issue), issue.message]);

describe("contact schema", () => {
    it("trims every text field, so a pasted space never fails or reaches the inbox", () => {
        expect(v.parse(EMAIL_ONLY, VALID)).toEqual({
            name: "Lucía Pérez",
            reach: "lucia@ejemplo.es",
            message: "Una pregunta.",
            consent: true,
        });
    });

    it.each([
        ["a Spanish mobile with spaces", "696 444 088"],
        ["a landline with the country code", "+34 932 123 456"],
        ["a foreign number", "+44 20 7946 0958"],
    ])("takes %s only where the site accepts a phone", (_, reach) => {
        expect(issues(PHONE_TOO, { ...VALID, reach })).toBeUndefined();
        expect(issues(EMAIL_ONLY, { ...VALID, reach })).toEqual([["reach", "invalid"]]);
    });

    it("lets the message be left out only where the site doesn't require it", () => {
        expect(v.parse(PHONE_TOO, { ...VALID, message: undefined }).message).toBe("");
        expect(issues(EMAIL_ONLY, { ...VALID, message: "   " })).toEqual([["message", "required"]]);
    });

    it.each([
        ["a blank name", { name: "   " }, "name", "required"],
        ["no name at all", { name: undefined }, "name", "required"],
        ["no way to reach the sender", { reach: "   " }, "reach", "required"],
        ["a number too short to dial", { reach: "6964" }, "reach", "invalid"],
        ["an address with no domain", { reach: "lucia@" }, "reach", "invalid"],
        ["a name past 245 characters", { name: "a".repeat(246) }, "name", "long"],
        ["a message past 5,000 characters", { message: "a".repeat(5001) }, "message", "long"],
        ["consent left unticked", { consent: false }, "consent", "required"],
        ["consent sent as a string", { consent: "true" }, "consent", "required"],
    ])("rejects %s with the issue the caller words", (_, change, field, issue) => {
        expect(issues(PHONE_TOO, { ...VALID, ...change })).toEqual([[field, issue]]);
    });

    it("names every missing field at once, so the sender fixes them in one pass", () => {
        expect(issues(EMAIL_ONLY, {})?.map(([field]) => field)).toEqual([
            "name",
            "reach",
            "message",
            "consent",
        ]);
    });
});
