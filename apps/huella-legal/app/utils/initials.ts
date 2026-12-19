export const initials = (name: string): string => {
    const words = name.trim().split(/\s+/).filter(Boolean);
    const capitalised = words.filter((word) => /^\p{Lu}/u.test(word));

    return (capitalised.length ? capitalised : words)
        .slice(0, 2)
        .map((word) => word.charAt(0).toLocaleUpperCase("es"))
        .join("");
};
