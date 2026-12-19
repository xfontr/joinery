const MIN_LENGTH = 4;
const MAX_LENGTH = 12;
const MAX_RIGHT = 95;
const MIN_RIGHT = 45;

/** How far right of a menu item its hover carousel sits: a shorter item name pushes it further out. */
export const carouselOffset = (item: string): string => {
    const length = Math.min(Math.max(item.length, MIN_LENGTH), MAX_LENGTH);
    const ratio = (length - MIN_LENGTH) / (MAX_LENGTH - MIN_LENGTH);

    return `-${(MAX_RIGHT - ratio * (MAX_RIGHT - MIN_RIGHT)).toFixed(0)}%`;
};
