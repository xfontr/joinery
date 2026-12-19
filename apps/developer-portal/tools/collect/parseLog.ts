import { parse } from "csv-parse/sync";
import type { UsageRecord } from "#layers/telemetry/shared/usage.ts";

/** One log's rows keyed by its header line; a row whose cells don't match the header is skipped. */
export const parseLog = (text: string): UsageRecord[] =>
    parse<UsageRecord>(text, {
        columns: true,
        skip_empty_lines: true,
        skip_records_with_error: true,
    }).filter((record) => record.at);
