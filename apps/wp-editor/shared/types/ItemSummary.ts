import type { BaseMeta } from "./BaseMeta.ts";
import type { ItemKey } from "./ItemKey.ts";
import type { ItemState } from "./ItemState.ts";
import type { Proposal } from "./Proposal.ts";

/** An item as the changeset's list carries it: both bodies stay on disk until it is opened. */
export interface ItemSummary {
    key: ItemKey;
    base: BaseMeta;
    proposal: Omit<Proposal, "content"> | null;
    state: ItemState;
}
