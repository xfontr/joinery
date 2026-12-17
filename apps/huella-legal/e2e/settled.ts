import type { Locator } from "@playwright/test";

// The e2e tsconfig has no DOM lib
interface Animatable {
    getAnimations: (options: { subtree: boolean }) => { finished: Promise<unknown> }[];
}

/** Waits out an element's fade-in, during which axe measures its text against the page showing through. */
export const settled = async (locator: Locator): Promise<void> => {
    await locator.evaluate((element) =>
        Promise.allSettled(
            (element as unknown as Animatable)
                .getAnimations({ subtree: true })
                .map(({ finished }) => finished),
        ),
    );
};
