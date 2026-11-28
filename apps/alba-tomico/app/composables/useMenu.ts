/** Whether the full-screen menu is open, shared by every menu that opens or closes it. */
export const useMenu = () => useState("menu-open", () => false);
