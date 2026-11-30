/**
 * A view-transition type: `forward` pans the strip right to left, `back` the other way, and `up` and
 * `down` pan to a page stacked above or below the menu.
 */
export type StripPan = "forward" | "back" | "up" | "down";

// The site reads left to right: contact, the landing, the menu, a genre, a project
const CONTACT = 0;
const LANDING = 1;
const MENU = 2;
const GENRE = 3;
const PROJECT = 4;

// The menu's first and last genres sit above and below it; the ones between stay beside it
const STACKED: Partial<Record<string, "up" | "down">> = { "/work": "up", "/still-life": "down" };
const OPPOSITE = { up: "down", down: "up" } as const;

const position = (path: string) => {
    const [first, second] = path.split("/").filter(Boolean);

    if (!first) return LANDING;
    if (first === "contact") return CONTACT;

    return second ? PROJECT : GENRE;
};

const pan = (from: number, to: number): StripPan[] => {
    if (from === to) return [];

    return [to > from ? "forward" : "back"];
};

/** The pan for a page change, which leaves from the menu when the menu was open. */
export const navigationPan = (from: string, to: string, menuOpen: boolean): StripPan[] => {
    const stacked = menuOpen && STACKED[to];

    if (stacked) return [stacked];

    return pan(menuOpen ? MENU : position(from), position(to));
};

/** The pan for opening or closing the menu over the page at `path`. */
export const menuPan = (path: string, opening: boolean): StripPan[] => {
    const stacked = STACKED[path];

    if (stacked) return [opening ? OPPOSITE[stacked] : stacked];

    return opening ? pan(position(path), MENU) : pan(MENU, position(path));
};
