export type ParsedFile = { file: string } & (
    { ok: true; value: unknown } | { ok: false; error: string }
);
