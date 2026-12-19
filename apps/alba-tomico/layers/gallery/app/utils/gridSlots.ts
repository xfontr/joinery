// The old site's fixed pattern of filled (1) and empty (0) cells, read left to right
const PATTERN = [
    "11010110110100111001010010101110011011000110010110",
    "11011011100110011010110101110110011101101100110111",
    "01100111010111001100110101100111001010100111001101",
    "10110100111011100101110110101100111011010111010110",
    "11101011011001110101110101110110011011101101100111",
    "01011101101011011101100111011010111001101101100111",
].join("");

/** Spreads items over the pattern's filled cells, repeating it past its end, ending at the cell after the last item. */
export const gridSlots = <T>(items: T[]): (T | null)[] => {
    const slots: (T | null)[] = [];
    let next = 0;

    while (next < items.length) {
        slots.push(PATTERN[slots.length % PATTERN.length] === "1" ? items[next++]! : null);
    }

    return slots;
};
