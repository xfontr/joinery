/** The issue number a `<type>/<area>/<number>-<slug>` branch was picked for, as `issue:pick` names it. */
export const ticketOfBranch = (branch: string): number | null => {
    const match = /^[^/]+\/[^/]+\/(\d+)-/.exec(branch);

    return match ? Number(match[1]) : null;
};
