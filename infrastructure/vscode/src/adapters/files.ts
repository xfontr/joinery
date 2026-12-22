import { existsSync, readdirSync, realpathSync } from "node:fs";
import { join } from "node:path";

const PROJECTS_DIR = "data/workflows/projects";

/** Every workflow project's id, one per `<id>.yaml`, as `workflow:next` knows them. */
export const projectIds = (root: string): string[] => {
    const dir = join(root, PROJECTS_DIR);

    return existsSync(dir)
        ? readdirSync(dir)
              .filter((file) => file.endsWith(".yaml"))
              .map((file) => file.replace(/\.yaml$/, ""))
              .sort((a, b) => a.localeCompare(b))
        : [];
};

export const canonical = (path: string): string => (existsSync(path) ? realpathSync(path) : path);
