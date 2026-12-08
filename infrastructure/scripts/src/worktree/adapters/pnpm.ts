import { capture, type Captured } from "../../shared/adapters/exec.ts";

export const install = (root: string): Captured =>
    capture("pnpm", ["--dir", root, "install", "--frozen-lockfile", "--ignore-scripts"]);

export const prepareNuxt = (root: string): Captured =>
    capture("pnpm", ["--dir", root, "exec", "nx", "run-many", "-t", "nuxt-prepare"]);

export const installHooks = (root: string): Captured =>
    capture("pnpm", ["--dir", root, "exec", "husky"]);
