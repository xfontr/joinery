type Env = Record<string, string | undefined>;

export const isShared = (env: Env): boolean => !env.CI;

export const limited = (args: readonly string[], env: Env, tasks: number): readonly string[] => {
    const isChosen = env.NX_PARALLEL || args.some((arg) => arg.startsWith("--parallel"));

    return isShared(env) && !isChosen ? [...args, `--parallel=${tasks}`] : args;
};
