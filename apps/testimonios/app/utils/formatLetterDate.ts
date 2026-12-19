/** `2023-05-26` as the lab prints it, `26.05.2023`; anything else unchanged. */
export const formatLetterDate = (date: string): string => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);

    return match ? `${match[3]}.${match[2]}.${match[1]}` : date;
};
