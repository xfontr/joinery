import { appendFileSync } from "node:fs";
import process from "node:process";
import { ExpectedError } from "../../shared/errors.ts";

export const requireEnv = (name: string): string => {
    const value = process.env[name];
    if (!value)
        throw new ExpectedError(`${name} is not set; this command runs inside GitHub Actions.`);
    return value;
};

export const setOutput = (name: string, value: string): void => {
    appendFileSync(requireEnv("GITHUB_OUTPUT"), `${name}=${value}\n`);
};

export const summarise = (markdown: string): void => {
    appendFileSync(requireEnv("GITHUB_STEP_SUMMARY"), `${markdown}\n`);
};

/** A workflow command, which the runner turns into an annotation on the run. */
export const annotate = (level: "notice" | "warning", message: string): void => {
    process.stdout.write(`::${level}::${message}\n`);
};
