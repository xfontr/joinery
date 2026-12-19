import { inherit } from "../../shared/adapters/exec.ts";
import { at } from "../../shared/adapters/git.ts";

/** Resolves to whether pnpm exited cleanly. */
export const pnpm = (...args: string[]): boolean => inherit("pnpm", args, at()) === 0;
