export interface Holder {
    pid: number;
    worktree: string;
    trigger: string;
    startedAt: number;
}

export const parseHolder = (text: string): Holder | undefined => {
    try {
        const holder = JSON.parse(text) as Partial<Holder> | null;
        return typeof holder?.pid === "number" ? (holder as Holder) : undefined;
    } catch {
        return undefined;
    }
};

export const elapsed = (ms: number): string => {
    const seconds = Math.max(0, Math.round(ms / 1000));
    const minutes = Math.floor(seconds / 60);
    return minutes > 0 ? `${minutes}m ${seconds % 60}s` : `${seconds}s`;
};

export const waitingFor = ({ worktree, trigger, startedAt }: Holder, now: number): string =>
    `Waiting for \`pnpm ${trigger}\` in ${worktree}, running for ${elapsed(now - startedAt)}...`;
