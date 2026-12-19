import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { contactSchema } from "./contact";

const schema = contactSchema((issue) => issue);

const VALID = {
    name: " Lucía Pérez ",
    email: " lucia@ejemplo.es ",
    phone: "",
    message: "",
    consent: true,
};

const issues = (input: Record<string, unknown>) =>
    v.safeParse(schema, input).issues?.map((issue) => [v.getDotPath(issue), issue.message]);

describe("contact schema", () => {
    it("trims the fields, so a pasted space never fails or reaches the inbox", () => {
        expect(v.parse(schema, { ...VALID, phone: " 696 444 088 " })).toEqual({
            name: "Lucía Pérez",
            email: "lucia@ejemplo.es",
            phone: "696 444 088",
            message: "",
            consent: true,
        });
    });

    it.each([
        ["only an email", { email: "lucia@ejemplo.es", phone: "" }],
        ["only a Spanish mobile with spaces", { email: "", phone: "696 444 088" }],
        ["only a landline with the country code", { email: "", phone: "+34 932 123 456" }],
        ["only a foreign number", { email: "", phone: "+44 20 7946 0958" }],
        ["both an email and a phone", { email: "lucia@ejemplo.es", phone: "696 444 088" }],
        ["a request that leaves the phone out", { phone: undefined }],
    ])("takes %s as a way to reach the reader", (_, change) => {
        expect(issues({ ...VALID, ...change })).toBeUndefined();
    });

    it.each([
        ["a blank name", { name: "   " }, "name", "required"],
        ["neither an email nor a phone", { email: "   ", phone: " " }, "email", "reach"],
        ["a number too short to dial", { phone: "6964" }, "phone", "invalid"],
        ["an address with no domain", { email: "lucia@" }, "email", "invalid"],
        ["a name past 245 characters", { name: "a".repeat(246) }, "name", "long"],
        ["a message past 5,000 characters", { message: "a".repeat(5001) }, "message", "long"],
        ["consent left unticked", { consent: false }, "consent", "required"],
    ])("rejects %s with the issue the caller words", (_, change, field, issue) => {
        expect(issues({ ...VALID, ...change })).toEqual([[field, issue]]);
    });

    it("refuses a bad email even when a good phone is there to fall back on", () => {
        expect(issues({ ...VALID, email: "lucia@", phone: "696 444 088" })).toEqual([
            ["email", "invalid"],
        ]);
    });
});
