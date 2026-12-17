import { serve } from "@hono/node-server";
import { app } from "./app.ts";
import { DEFAULT_PORT } from "./configs/constants.ts";

const port = Number(process.env.PORT || DEFAULT_PORT);
if (!Number.isInteger(port) || port <= 0)
    throw new Error(`PORT must be a positive integer; got "${process.env.PORT}"`);

serve({ fetch: app.fetch, port }, (info) => {
    // eslint-disable-next-line no-console -- the dev server announces where it listens
    console.log(`🌐 Translations being served at http://localhost:${info.port}`);
});
