import type { Args } from "../shared/cli.ts";
import { optionValue } from "../shared/domain/cli.ts";
import { ExpectedError } from "../shared/errors.ts";
import { out } from "../shared/adapters/io.ts";
import { appExists, readBoundaries, writeApp, writeBoundaries } from "./adapters/files.ts";
import { pnpm } from "./adapters/pnpm.ts";
import { appFiles, appSpec, scopeOf, withScope } from "./domain/app.ts";

export const main = ({ flags, positionals }: Args): void => {
    const spec = appSpec({
        name: positionals[0],
        kind: optionValue(flags, "kind"),
        description: optionValue(flags, "description"),
        title: optionValue(flags, "title"),
        url: optionValue(flags, "url"),
    });

    if (appExists(spec.name)) throw new ExpectedError(`apps/${spec.name} already exists.`);

    // Before any write, so a missing scope anchor leaves no half-made app behind
    const boundaries = withScope(readBoundaries(), scopeOf(spec));

    writeApp(spec.name, appFiles(spec));
    writeBoundaries(boundaries);
    out.success(`Wrote apps/${spec.name} as a ${spec.kind} app, tagged ${scopeOf(spec)}.`);

    if (!pnpm("install") || !pnpm("docs:map")) {
        throw new ExpectedError("Finish with `pnpm install` and then `pnpm docs:map`.");
    }

    out.info(`Next: \`pnpm exec nx run-many -t lint typecheck test -p @joinery/${spec.name}\`.`);
};
