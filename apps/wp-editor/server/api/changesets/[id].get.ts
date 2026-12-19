import { bulkApplyBlocker, bulkRestoreBlocker, derivedStatus } from "../../../shared/rules.ts";
import type { Item } from "../../../shared/types/Item.ts";
import type { ItemSummary } from "../../../shared/types/ItemSummary.ts";

const withoutContent = <T extends { content: string }>(value: T): Omit<T, "content"> =>
    Object.fromEntries(Object.entries(value).filter(([field]) => field !== "content")) as Omit<
        T,
        "content"
    >;

/** Drops both bodies, which only the opened item needs: a changeset of hundreds is megabytes of HTML. */
const toSummary = ({ key, base, proposal, state }: Item): ItemSummary => ({
    key,
    base: withoutContent(base),
    proposal: proposal && withoutContent(proposal),
    state,
});

export default defineEventHandler((event) =>
    refusing(async () => {
        const store = useStore(event);
        const id = getRouterParam(event, "id")!;
        const changeset = await store.readChangeset(id);

        if (!changeset) throw createError({ statusCode: 404, message: `No changeset ${id}.` });

        const items = await store.readItems(id);
        const settings = await store.readSettings();
        const runs = await store.listRuns(id);
        const lastDryRun = runs.find(({ kind }) => kind === "dry-run") ?? null;

        return {
            changeset: { ...changeset, status: derivedStatus(changeset, items) },
            items: items.map(toSummary),
            settings,
            runs,
            bulkBlocker: bulkApplyBlocker(items, settings, lastDryRun),
            restoreBlocker: bulkRestoreBlocker(items, settings),
        };
    }),
);
