import { cycleProblem, readCapability, withStageNeeds } from "./capability.ts";
import { STAGE_NEED_PREFIX } from "./constants.ts";
import { isRecord, Reader } from "./reader.ts";
import type { Capability } from "./types/Capability.ts";
import type { Template } from "./types/Template.ts";

const duplicates = (ids: string[]): string[] =>
    [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))].sort((a, b) =>
        a.localeCompare(b),
    );

const referenceProblems = (
    capability: Capability,
    known: { stageIds: Set<string>; groupIds: Set<string>; capabilityIds: Set<string> },
): string[] => {
    const problems: string[] = [];

    if (capability.stage && !known.stageIds.has(capability.stage)) {
        problems.push(
            `capability \`${capability.id}\` names stage \`${capability.stage}\`, which the template doesn't have`,
        );
    }

    if (capability.group && !known.groupIds.has(capability.group)) {
        problems.push(
            `capability \`${capability.id}\` names group \`${capability.group}\`, which the template doesn't have`,
        );
    }

    const isKnown = (id: string) =>
        known.capabilityIds.has(id) ||
        (id.startsWith(STAGE_NEED_PREFIX) &&
            known.stageIds.has(id.slice(STAGE_NEED_PREFIX.length)));

    for (const dependency of capability.dependsOn.filter((id) => !isKnown(id))) {
        problems.push(
            `capability \`${capability.id}\` depends on \`${dependency}\`, which the template doesn't have`,
        );
    }

    return problems;
};

const templateRuleProblems = ({ stages, groups, capabilities, types }: Template): string[] => {
    const problems: string[] = [];
    const stageIds = new Set(stages.map((stage) => stage.id));
    const groupIds = new Set(groups.map((group) => group.id));
    const capabilityIds = new Set(capabilities.map((capability) => capability.id));

    for (const id of duplicates(groups.map((group) => group.id))) {
        problems.push(`group \`${id}\` is declared twice`);
    }

    for (const id of groupIds) {
        if (capabilityIds.has(id)) {
            problems.push(
                `group \`${id}\` shares its id with a capability, so a switch can't tell them apart`,
            );
        }
    }

    for (const id of duplicates(stages.map((stage) => stage.id))) {
        problems.push(`stage \`${id}\` is declared twice`);
    }

    for (const id of duplicates(capabilities.map((capability) => capability.id))) {
        problems.push(`capability \`${id}\` is declared twice`);
    }

    for (const id of duplicates(types.map((type) => type.id))) {
        problems.push(`type \`${id}\` is declared twice`);
    }

    for (const type of types.filter(({ id }) => capabilityIds.has(id))) {
        problems.push(`type \`${type.id}\` shares its id with a capability`);
    }

    const known = { stageIds, groupIds, capabilityIds };

    return [
        ...problems,
        ...[...capabilities, ...types].flatMap((capability) =>
            referenceProblems(capability, known),
        ),
        ...cycleProblem(withStageNeeds(capabilities)),
    ];
};

/** A template read from parsed YAML, and everything about it that breaks the rules. */
export const readTemplate = (raw: unknown): { template: Template; problems: string[] } => {
    const reader = new Reader();
    const source = isRecord(raw) ? raw : {};

    if (!isRecord(raw)) reader.problems.push("the file isn't a mapping");

    const stages: Template["stages"] = [];

    for (const [index, stage] of reader.list(source, "stages", "template").entries()) {
        if (!isRecord(stage)) {
            reader.problems.push(`stage #${index + 1} isn't a mapping`);
            continue;
        }

        const id = reader.text(stage, "id", `stage #${index + 1}`);
        const where = `stage \`${id || index + 1}\``;

        stages.push({
            id,
            title: reader.text(stage, "title", where),
            goal: reader.text(stage, "goal", where, ""),
        });
    }

    const groups: Template["groups"] = [];

    for (const [index, group] of reader.list(source, "groups", "template").entries()) {
        if (!isRecord(group)) {
            reader.problems.push(`group #${index + 1} isn't a mapping`);
            continue;
        }

        const id = reader.text(group, "id", `group #${index + 1}`);
        const where = `group \`${id || index + 1}\``;
        const optional = group.optional === true;

        groups.push({
            id,
            title: reader.text(group, "title", where),
            summary: reader.text(group, "summary", where, ""),
            optional,
            default: optional ? group.default === true : true,
        });
    }

    const capabilities = reader
        .list(source, "capabilities", "template")
        .flatMap((capability, index) => readCapability(reader, capability, index) ?? []);

    const types = reader
        .list(source, "types", "template")
        .flatMap((type, index) => readCapability(reader, type, index) ?? []);

    const template: Template = {
        id: reader.text(source, "id", "template"),
        title: reader.text(source, "title", "template"),
        summary: reader.text(source, "summary", "template", ""),
        stages,
        groups,
        capabilities,
        types,
    };

    return { template, problems: [...reader.problems, ...templateRuleProblems(template)] };
};

/** Lessons written into the templates, on fixed and repeatable blocks alike. */
export const lessonCount = (templates: readonly Template[]): number =>
    templates.reduce(
        (sum, template) =>
            [...template.capabilities, ...template.types].reduce(
                (count, block) => count + block.lessons.length,
                sum,
            ),
        0,
    );
