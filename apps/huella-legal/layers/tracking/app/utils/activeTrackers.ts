import type { TrackerKey } from "#layers/tracking/app/trackers";

/** The trackers this deploy has an ID for. */
export const activeTrackers = (trackers: Record<TrackerKey, { id: string }>): TrackerKey[] =>
    (Object.keys(trackers) as TrackerKey[]).filter((key) => trackers[key].id);
