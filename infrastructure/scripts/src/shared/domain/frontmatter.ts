import { parse } from "yaml";

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---/;

const parseBlock = (block: string, source: string): unknown => {
    try {
        return parse(block);
    } catch (error) {
        throw new Error(`${source}: its frontmatter isn't valid YAML`, { cause: error });
    }
};

/** A markdown file's frontmatter as YAML; `{}` when it has none or it holds no mapping. */
export const frontmatterOf = (text: string, source: string): Record<string, unknown> => {
    const block = FRONTMATTER.exec(text)?.[1];
    const parsed = block === undefined ? null : parseBlock(block, source);

    return parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {};
};
