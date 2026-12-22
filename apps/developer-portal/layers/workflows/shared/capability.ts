import { asText, isRecord, type Reader } from "./reader.ts";
import { COMPLEXITY_SCALE, KINDS, REUSE_PLANS, STAGE_NEED_PREFIX } from "./constants.ts";
import type { Capability } from "./types/Capability.ts";
import type { Kind } from "./types/Kind.ts";
import type { ReusePlan } from "./types/ReusePlan.ts";

const readReuse = (reader: Reader, raw: unknown, where: string): Capability["reuse"] => {
    if (raw === undefined) return null;

    const rawReuse = isRecord(raw) ? raw : {};
    const plan = asText(rawReuse.plan) ?? "";

    if ((REUSE_PLANS as readonly string[]).includes(plan)) {
        return { plan: plan as ReusePlan, from: asText(rawReuse.from) };
    }

    reader.problems.push(
        `${where}: \`reuse.plan: ${plan || "(missing)"}\` isn't one of ${REUSE_PLANS.join(", ")}`,
    );

    return null;
};

const readComplexity = (reader: Reader, raw: unknown, where: string): number | null => {
    if (typeof raw === "number" && (COMPLEXITY_SCALE as readonly number[]).includes(raw))
        return raw;

    if (raw !== undefined) {
        reader.problems.push(
            `${where}: \`complexity: ${JSON.stringify(raw)}\` isn't one of ${COMPLEXITY_SCALE.join(", ")}`,
        );
    }

    return null;
};

const readKind = (reader: Reader, raw: unknown, where: string): Kind => {
    const kind = asText(raw) ?? "build";
    if ((KINDS as readonly string[]).includes(kind)) return kind as Kind;

    reader.problems.push(`${where}: \`kind: ${kind}\` isn't one of ${KINDS.join(", ")}`);

    return "build";
};

export const readCapability = (reader: Reader, raw: unknown, index: number): Capability | null => {
    if (!isRecord(raw)) {
        reader.problems.push(`capability #${index + 1} isn't a mapping`);

        return null;
    }

    const id = reader.text(raw, "id", `capability #${index + 1}`);
    const where = `capability \`${id || index + 1}\``;
    const onDemand = raw.onDemand === true;
    const optional = raw.optional === true;

    if (onDemand && optional) {
        reader.problems.push(
            `${where}: an \`onDemand\` block has no switch, so it can't be \`optional\``,
        );
    }

    const reuse = readReuse(reader, raw.reuse, where);
    const complexity = readComplexity(reader, raw.complexity, where);
    const kind = readKind(reader, raw.kind, where);

    return {
        id,
        stage: reader.text(raw, "stage", where),
        group: asText(raw.group),
        title: reader.text(raw, "title", where),
        summary: reader.text(raw, "summary", where, ""),
        kind,
        optional,
        default: optional ? raw.default === true : true,
        onDemand,
        dependsOn: reader.texts(raw, "dependsOn", where),
        doneWhen: reader.texts(raw, "doneWhen", where),
        reuse,
        lessons: reader
            .list(raw, "lessons", where)
            .filter(isRecord)
            .map((lesson) => ({
                text: reader.text(lesson, "text", `${where} lesson`),
                issues: reader
                    .list(lesson, "issues", `${where} lesson`)
                    .filter((issue): issue is number => typeof issue === "number"),
            })),
        tickets: reader
            .list(raw, "tickets", where)
            .filter(isRecord)
            .map((ticket) => ({
                title: reader.text(ticket, "title", `${where} ticket`),
                criteria: reader.texts(ticket, "criteria", `${where} ticket`),
            })),
        complexity,
    };
};

/** The blocks with each `stage:<id>` need swapped for every other block in that stage. */
export const withStageNeeds = (capabilities: Capability[]): Capability[] => {
    const inStage = (stage: string, except: string): string[] =>
        capabilities
            .filter((other) => other.stage === stage && other.id !== except)
            .map(({ id }) => id);

    return capabilities.map((capability) => ({
        ...capability,
        dependsOn: [
            ...new Set(
                capability.dependsOn.flatMap((need) =>
                    need.startsWith(STAGE_NEED_PREFIX)
                        ? inStage(need.slice(STAGE_NEED_PREFIX.length), capability.id)
                        : [need],
                ),
            ),
        ],
    }));
};

/** The first loop of `dependsOn` links found, as the ids walked round it, or null when there is none. */
export const dependencyCycle = (capabilities: Capability[]): string[] | null => {
    const needs = new Map(capabilities.map(({ id, dependsOn }) => [id, dependsOn]));
    const finished = new Set<string>();
    const path: string[] = [];

    const walk = (id: string): string[] | null => {
        const at = path.indexOf(id);

        if (at >= 0) return [...path.slice(at), id];
        if (finished.has(id) || !needs.has(id)) return null;

        path.push(id);

        for (const need of needs.get(id) ?? []) {
            const cycle = walk(need);
            if (cycle) return cycle;
        }

        path.pop();
        finished.add(id);

        return null;
    };

    for (const { id } of capabilities) {
        const cycle = walk(id);
        if (cycle) return cycle;
    }

    return null;
};

/** What each block needs once switched-off blocks are taken out: their own needs take their place. */
export const routedNeeds = (
    all: Capability[],
    isOn: (capability: Capability) => boolean,
): Map<string, string[]> => {
    const byId = new Map(all.map((capability) => [capability.id, capability]));

    const needsOf = (id: string, seen: Set<string>): string[] => {
        const needs: string[] = [];

        for (const need of byId.get(id)?.dependsOn ?? []) {
            const dependency = byId.get(need);

            if (!dependency || seen.has(need)) continue;
            if (isOn(dependency)) needs.push(need);
            else needs.push(...needsOf(need, new Set([...seen, need])));
        }

        return needs;
    };

    return new Map(
        all.map((capability) => [
            capability.id,
            isOn(capability) ? [...new Set(needsOf(capability.id, new Set([capability.id])))] : [],
        ]),
    );
};

export const cycleProblem = (capabilities: Capability[]): string[] => {
    const cycle = dependencyCycle(capabilities);

    return cycle ? [`\`dependsOn\` goes round in a loop: ${cycle.join(" → ")}`] : [];
};
