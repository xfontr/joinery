import * as v from "valibot";

export const requiredText = (message: (issue: "required" | "long") => string, maxLength: number) =>
    v.pipe(
        v.string(() => message("required")),
        v.trim(),
        v.nonEmpty(() => message("required")),
        v.maxLength(maxLength, () => message("long")),
    );

export const email = (message: (issue: "required" | "invalid") => string) =>
    v.pipe(
        v.string(() => message("required")),
        v.trim(),
        v.nonEmpty(() => message("required")),
        v.email(() => message("invalid")),
    );

// A boolean that must be true, not `literal(true)`, so a checkbox's state fits the input
export const consent = (message: (issue: "required") => string) =>
    v.pipe(
        v.boolean(() => message("required")),
        v.value(true, () => message("required")),
    );
