import { rmSync } from "node:fs";
import { recordServerConsole } from "@joinery/configs/playwright/setup/server";
import { MOCKS } from "./mocks.ts";

rmSync(MOCKS, { recursive: true, force: true });
// Imported after the wipe, so the mocks copy the fixtures rather than keep `pnpm dev`'s state
await import("../mocks/server.ts");
recordServerConsole();
