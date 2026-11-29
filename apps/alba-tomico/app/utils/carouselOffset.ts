const MIN_LENGTH = 4;
const MAX_LENGTH = 12;
const MAX_RIGHT = 95;
const MIN_RIGHT = 45;

/** How far right of a menu item its hover carousel sits: shorter view names push it further out. */
export const carouselOffset = (view: string): string => {
    const length = Math.min(Math.max(view.length, MIN_LENGTH), MAX_LENGTH);
    const ratio = (length - MIN_LENGTH) / (MAX_LENGTH - MIN_LENGTH);

    return `-${(MAX_RIGHT - ratio * (MAX_RIGHT - MIN_RIGHT)).toFixed(0)}%`;
};
