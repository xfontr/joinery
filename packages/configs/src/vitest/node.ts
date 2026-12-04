import { fileURLToPath } from "node:url";
import { configDefaults, coverageConfigDefaults, defineConfig } from "vitest/config";
import type { CoverageOptions } from "vitest/node";

// A `globalSetup` path resolves against the consuming project's root, never against this file.
const prepareNuxt = fileURLToPath(new URL("./setup/prepareNuxt.mjs", import.meta.url));
const consoleGuard = fileURLToPath(new URL("./setup/consoleGuard.ts", import.meta.url));

const FLOOR = { lines: 40, statements: 40, functions: 40, branches: 40 };

/** The floor, unless the run only collects coverage for the developer portal's page. */
export const gated = (): CoverageOptions["thresholds"] =>
    process.env.COVERAGE_THRESHOLDS === "off" ? undefined : FLOOR;

const createNodeConfig = () =>
    defineConfig({
        test: {
            globals: false,
            exclude: [...configDefaults.exclude, "dist/**/*"],
            globalSetup: [prepareNuxt],
            setupFiles: [consoleGuard],
            coverage: {
                provider: "v8",
                include: [
                    "src/**/*.ts",
                    "lib/**/*.ts",
                    "app/**/*.ts",
                    "app/**/*.vue",
                    "server/**/*.ts",
                    "shared/**/*.ts",
                    "modules/**/*.ts",
                    "tools/**/*.ts",
                ],
                exclude: [
                    ...coverageConfigDefaults.exclude,
                    "dist/**/*",
                    ".nuxt/**/*",
                    ".report/**/*",
                    "coverage/**/*",
                    "**/*.config.ts",
                    "**/*.stories.ts",
                ],
                reporter: ["text", "html", "clover", "json", "json-summary", "lcov"],
                thresholds: gated(),
            },
        },
        plugins: [],
    });

export default createNodeConfig;
