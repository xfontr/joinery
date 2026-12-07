#!/usr/bin/env node
import { run } from "../shared/cli.ts";
import { comment, prepare } from "./main.ts";

await run({ prepare, comment });
