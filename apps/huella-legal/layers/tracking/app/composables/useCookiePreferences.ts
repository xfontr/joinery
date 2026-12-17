export const useCookiePreferences = () => {
    const { trackers } = useRuntimeConfig().public;

    return {
        enabled: activeTrackers(trackers).length > 0,
        open: async () => (await import("vanilla-cookieconsent")).showPreferences(),
    };
};
