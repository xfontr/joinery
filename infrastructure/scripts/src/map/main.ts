import type { Args } from "../shared/cli.ts";
import { ExpectedError } from "../shared/errors.ts";
import { out } from "../shared/adapters/io.ts";
import { PROJECT_ROOTS } from "../shared/domain/layout.ts";
import {
    docs,
    hookNames,
    MAP_PATH,
    projectManifests,
    projectScripts,
    readBoundaries,
    readMap,
    readDoc,
    rootScripts,
    skillFiles,
    workflowFiles,
    writeMap,
    writeDoc,
} from "./adapters/files.ts";
import { hooks, projectCommands, rootCommands, skills, workflows } from "./domain/capabilities.ts";
import { render } from "./domain/render.ts";
import {
    BOUNDARIES_DOC_PATH,
    boundaryRegions,
    constraintsIn,
    README_PATH,
    readmeRegions,
    spliceRegions,
} from "./domain/readme.ts";

interface Output {
    path: string;
    current: string;
    rendered: string;
    write: (markdown: string) => void;
}

const featureMap = (): Output => {
    const scripts = rootScripts();

    return {
        path: MAP_PATH,
        current: readMap(),
        rendered: render(
            [
                ...rootCommands(scripts),
                ...projectCommands(projectScripts(), scripts),
                ...hooks(hookNames()),
                ...workflows(workflowFiles()),
                ...skills(skillFiles()),
            ],
            docs(),
        ),
        write: writeMap,
    };
};

const spliced = (path: string, regions: Parameters<typeof spliceRegions>[1]): Output => {
    const current = readDoc(path);

    return {
        path,
        current,
        rendered: spliceRegions(current, regions, path),
        write: (markdown) => writeDoc(path, markdown),
    };
};

export const main = ({ flags }: Args): void => {
    const projects = projectManifests();

    const outputs = [
        featureMap(),
        spliced(README_PATH, readmeRegions(projects, PROJECT_ROOTS)),
        spliced(BOUNDARIES_DOC_PATH, boundaryRegions(constraintsIn(readBoundaries()), projects)),
    ];

    if (flags.has("check")) {
        const stale = outputs.filter(({ current, rendered }) => current !== rendered);

        if (stale.length > 0) {
            const paths = stale.map(({ path }) => path).join(", ");
            throw new ExpectedError(
                `${paths} out of date. Run \`pnpm docs:map\` and commit the result.`,
            );
        }

        out.success(`${outputs.map(({ path }) => path).join(", ")} up to date.`);

        return;
    }

    for (const { path, rendered, write } of outputs) {
        write(rendered);
        out.success(`Wrote ${path}.`);
    }
};
