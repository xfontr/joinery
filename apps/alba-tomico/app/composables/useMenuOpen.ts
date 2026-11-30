/** Whether the full-screen menu is open: the menu sets it, and anything the menu covers reads it. */
export const useMenuOpen = () => useState("menu-open", () => false);
