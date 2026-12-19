/** Each kind of work, with a page of its own at `/<genre>`, in the menu's order. */
export const GENRES = ["work", "editorial", "travel", "still-life"] as const;

export const SCATTERED_GENRES = [
    "editorial",
    "still-life",
] as const satisfies readonly (typeof GENRES)[number][];

/** The pages that show photos behind them rather than a body of work. */
export const BACKDROPS = ["home", "contact"] as const;

export const MENU_ITEMS = ["home", ...GENRES] as const;
