import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { contactSchema } from "./contact";

const schema = contactSchema((issue) => issue);

const VALID = {
    name: " Jordi Puig ",
    email: " jordi@ejemplo.es ",
    message: " Quisiera aparecer en el próximo volumen. ",
    consent: true,
};

const issues = (input: Record<string, unknown>) =>
    v.safeParse(schema, input).issues?.map((issue) => [v.getDotPath(issue), issue.message]);

describe("contact schema", () => {
    it("trims the fields, so a pasted space never fails or reaches the inbox", () => {
        expect(v.parse(schema, VALID)).toEqual({
            name: "Jordi Puig",
            email: "jordi@ejemplo.es",
            message: "Quisiera aparecer en el próximo volumen.",
            consent: true,
        });
    });

    it.each([
        ["a blank name", { name: "   " }, "name", "required"],
        ["no email", { email: " " }, "email", "required"],
        ["an address with no domain", { email: "jordi@" }, "email", "invalid"],
        ["an address past 254 characters", { email: `${"a".repeat(250)}@x.es` }, "email", "long"],
        ["a blank message", { message: "  " }, "message", "required"],
        ["a name past 245 characters", { name: "a".repeat(246) }, "name", "long"],
        ["a message past 5,000 characters", { message: "a".repeat(5001) }, "message", "long"],
        ["consent left unticked", { consent: false }, "consent", "required"],
    ])("rejects %s with the issue the caller words", (_, change, field, issue) => {
        expect(issues({ ...VALID, ...change })).toEqual([[field, issue]]);
    });
});
