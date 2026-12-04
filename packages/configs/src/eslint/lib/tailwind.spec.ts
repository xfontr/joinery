import { describe, expect, it } from "vitest";
import tailwind, { type TailwindBans } from "./tailwind.ts";

const RULE = "better-tailwindcss/no-restricted-classes";

interface Config {
    rules: Record<string, unknown>;
}

const messagesFor = (bans: TailwindBans, classes: string): string[] => {
    const { rules } = tailwind("main.css", bans) as Config;
    const [, { restrict }] = rules[RULE] as [string, { restrict: TailwindBans["restrict"] }];

    return (restrict ?? [])
        .filter(({ pattern }) => new RegExp(pattern).test(classes))
        .map(({ message }) => message.replace("$0", classes));
};

describe("tailwind", () => {
    it("adds no restricted-classes rule without bans, so an app's own block stays in force", () => {
        expect((tailwind("main.css") as Config).rules).not.toHaveProperty(RULE);
    });

    it.each(["bg-red-500", "md:!text-neutral-700/50", "border-x-sky-300"])(
        "bans a palette step and names the roles to use instead (%s)",
        (classes) => {
            expect(messagesFor({ roles: "bg-default" }, classes)).toEqual([
                `"${classes}" names a palette step: use bg-default.`,
            ]);
        },
    );

    it.each(["bg-[#333]", "fill-[var(--x)]", "bg-(--color-ink)", "bg-[red]"])(
        "bans a colour written as a value when asked (%s)",
        (classes) => {
            expect(messagesFor({ colourValues: true }, classes)).toEqual([
                expect.stringContaining("hard-codes a colour"),
            ]);
        },
    );

    it.each(["border-[2px]", "bg-default", "text-white", "bg-(--tone)"])(
        "leaves a size, a role, black or white and a variable to the app (%s)",
        (classes) => {
            expect(messagesFor({ roles: "bg-default" }, classes)).toEqual([]);
        },
    );

    it("bans type values and every bracket only when asked", () => {
        expect(messagesFor({ typeValues: true }, "tracking-[0.1em]")).toEqual([
            expect.stringContaining("hard-codes a type value"),
        ]);
        expect(messagesFor({ typeValues: true }, "w-[3px]")).toEqual([]);
        expect(messagesFor({ brackets: true }, "w-[3px]")).toEqual([
            expect.stringContaining("hard-codes a value"),
        ]);
    });

    it("keeps an app's own restriction beside the shared ones", () => {
        const own = { pattern: "^z-9$", message: '"$0" is too high.' };

        expect(messagesFor({ roles: "bg-default", restrict: [own] }, "z-9")).toEqual([
            '"z-9" is too high.',
        ]);
    });
});
