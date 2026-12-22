import type { BadgeProps } from "@nuxt/ui";
import { isApplied, isPending, isReviewRequested } from "../../shared/rules.ts";
import type { ItemSummary } from "#shared/types/ItemSummary.ts";

export const ITEM_FILTERS = [
    "all",
    "pending",
    "requested",
    "unreviewed",
    "seen",
    "confirmed",
    "applied",
    "rejected",
    "drift",
] as const;
export type ItemFilter = (typeof ITEM_FILTERS)[number];

type Reviewable = Pick<ItemSummary, "proposal" | "state">;

type Translate = (key: string, params?: Record<string, unknown>) => string;

/** The one badge that best says where an item stands, most decisive state first. */
export const itemBadge = (
    { state, proposal }: Reviewable,
    t: Translate,
): { label: string; color: BadgeProps["color"] } => {
    if (state.drift) return { label: t("badge.drift"), color: "warning" };
    if (state.applied && !state.restored) return { label: t("badge.applied"), color: "primary" };
    if (state.rejected) return { label: t("badge.rejected"), color: "error" };
    if (!proposal) return { label: t("badge.noChange"), color: "neutral" };

    const level =
        state.level === "confirmed" || state.level === "seen" ? state.level : "unreviewed";

    const label = t(`badge.${level}`);
    const color = ({ confirmed: "success", seen: "info", unreviewed: "neutral" } as const)[level];

    return { label: state.restored ? t("badge.restored", { state: label }) : label, color };
};

export const matchesFilter = (item: Reviewable, filter: ItemFilter): boolean => {
    const { state } = item;

    switch (filter) {
        case "all":
            return true;
        case "pending":
            return isPending(item);
        case "requested":
            return isPending(item) && isReviewRequested(item);
        case "applied":
            return isApplied(item);
        case "rejected":
            return !!state.rejected;
        case "drift":
            return !!state.drift;
        default:
            return isPending(item) && state.level === filter;
    }
};

export const formatDate = (iso: string): string =>
    iso ? new Date(iso).toLocaleDateString(undefined, { dateStyle: "medium" }) : "";
