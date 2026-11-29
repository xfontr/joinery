import type { MENU_ITEMS } from "../constants";
import type { Photo } from "./Photo";

/** The photos each menu item's hover carousel cycles through. */
export type MenuPhotos = Record<(typeof MENU_ITEMS)[number], Photo[]>;
