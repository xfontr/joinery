import type { Changeset } from "#shared/types/Changeset.ts";
import type { Item } from "#shared/types/Item.ts";
import type { ItemKey } from "#shared/types/ItemKey.ts";
import type { ItemSummary } from "#shared/types/ItemSummary.ts";
import type { Proposal } from "#shared/types/Proposal.ts";
import type { RunReport } from "#shared/types/RunReport.ts";
import type { Settings } from "#shared/types/Settings.ts";

interface ChangesetView {
    changeset: Changeset;
    items: ItemSummary[];
    settings: Settings;
    runs: RunReport[];
    bulkBlocker: string | null;
    restoreBlocker: string | null;
}

export type ItemAction =
    | "seen"
    | "confirm"
    | "unconfirm"
    | "reject"
    | "unreject"
    | "apply"
    | "dry-run"
    | "restore"
    | "repull";

/** The refusal text a server rule put in the 409, falling back to the transport error. */
export const messageOf = (error: unknown): string =>
    (error as { data?: { message?: string } }).data?.message ?? (error as Error).message;

const PROGRESS_POLL_MS = 1000;

const TOAST_MESSAGES = {
    seen: "changeset.toast.seen",
    confirm: "changeset.toast.confirm",
    unconfirm: "changeset.toast.unconfirm",
    reject: "changeset.toast.reject",
    unreject: "changeset.toast.unreject",
    apply: "changeset.toast.apply",
    "dry-run": "changeset.toast.dryRun",
    restore: "changeset.toast.restore",
    repull: "changeset.toast.repull",
} as const satisfies Record<ItemAction, string>;

/** A bulk run's kind and its latest progress save, polled while the run is in flight. */
const useRunProgress = (base: string) => {
    const running = ref<RunReport["kind"] | null>(null);
    const progress = ref<RunReport | null>(null);

    const watchProgress = async <T>(kind: RunReport["kind"], start: () => Promise<T>) => {
        running.value = kind;

        const startedAt = new Date().toISOString();
        let finished = false;

        const check = async () => {
            // eslint-disable-next-line joinery/no-silent-catch -- a failed poll skips one tick; the run's own result still arrives
            const latest = await $fetch<RunReport | null>(`${base}/progress`).catch(() => null);

            if (!finished) progress.value = latest && latest.at >= startedAt ? latest : null;
        };

        const poll = setInterval(() => void check(), PROGRESS_POLL_MS);

        try {
            return await start();
        } finally {
            finished = true;
            clearInterval(poll);
            running.value = null;
            progress.value = null;
        }
    };

    return { running, progress, watchProgress };
};

const useWriteRunner = (refreshes: (() => Promise<void>)[]) => {
    const toast = useToast();
    const { t } = useI18n();
    /** The write in flight: an item action, `save`, or `bulk:<kind>`. */
    const busy = ref<string | null>(null);

    /** Runs a write, reports a refusal as a toast, and refreshes the view either way. */
    const run = async <T>(
        task: string,
        label: string,
        write: () => Promise<T>,
        quiet = false,
    ): Promise<T | null> => {
        busy.value = task;

        try {
            const result = await write();

            if (!quiet) toast.add({ title: label, color: "success", icon: "i-lucide-check" });

            return result;
        } catch (error) {
            toast.add({
                title: t("changeset.toast.refused", { action: label }),
                description: messageOf(error),
                color: "error",
            });

            return null;
        } finally {
            busy.value = null;
            await Promise.all(refreshes.map((refresh) => refresh()));
        }
    };

    return { busy, run };
};

export const useChangeset = (id: string) => {
    const { t } = useI18n();
    const request = useFetch<ChangesetView>(`/api/changesets/${id}`, { key: `changeset-${id}` });
    const base = `/api/changesets/${id}`;
    const { running, progress, watchProgress } = useRunProgress(base);

    // A plain string path: Nitro's typed-route inference over these templates exceeds tsc's depth.
    const call = <T>(path: string, options: { method: "POST" | "PUT"; body?: Proposal }) =>
        $fetch<T>(`${base}${path}`, options);

    const refreshes: (() => Promise<void>)[] = [() => request.refresh()];
    const { busy, run } = useWriteRunner(refreshes);

    /** The one article being reviewed, with both bodies; refreshed with the list after every action. */
    const openItem = (key: () => ItemKey | undefined) => {
        const item = useAsyncData(
            () => `changeset-${id}-${key() ?? "none"}`,
            () => {
                const current = key();

                return current ? $fetch<Item>(`${base}/items/${current}`) : Promise.resolve(null);
            },
            { default: () => null },
        );

        refreshes.push(() => item.refresh());

        return item;
    };

    return Object.assign(request, {
        openItem,
        busy,
        running,
        progress,
        act: (key: ItemKey, action: ItemAction, quiet = false) =>
            run(
                action,
                t(TOAST_MESSAGES[action], { key }),
                () => call(`/items/${key}/${action}`, { method: "POST" }),
                quiet,
            ),
        save: (key: ItemKey, proposal: Proposal) =>
            run("save", t("changeset.toast.saved", { key }), () =>
                call(`/items/${key}`, { method: "PUT", body: proposal }),
            ),
        /** Resolves once the view is refreshed, so the new report is `runs[0]`. */
        bulk: (kind: RunReport["kind"]) =>
            run(
                `bulk:${kind}`,
                runText(t, kind, "name"),
                () => watchProgress(kind, () => call<RunReport>(`/${kind}`, { method: "POST" })),
                true,
            ),
    });
};
