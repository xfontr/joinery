interface BranchIssue {
    area: string;
    number: number;
}

/** The area and issue number a `<type>/<area>/<number>-<slug>` branch carries. */
export const issueFromBranch = (branch: string): BranchIssue | undefined => {
    const match = /^[^/]+\/([^/]+)\/(\d+)-/.exec(branch);

    return match?.[1] && match[2] ? { area: match[1], number: Number(match[2]) } : undefined;
};
