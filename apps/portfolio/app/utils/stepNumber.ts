/** `0` → `01`, the number a list's first step shows. */
export const stepNumber = (index: number): string => String(index + 1).padStart(2, "0");
