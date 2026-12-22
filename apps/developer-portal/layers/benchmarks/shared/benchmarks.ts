import type { Benchmark } from "#layers/benchmarks/shared/types/Benchmark.ts";
import type { BenchmarkVerdict } from "#layers/benchmarks/shared/types/BenchmarkVerdict.ts";
import { DOC_ASSETS } from "#layers/docs/shared/docLinks.ts";
import { stripLeadingEmoji } from "#layers/docs/shared/docPages.ts";
import { countBy } from "#layers/docs/shared/records.ts";

/** Ordered from most to least worth studying, which is also how the gallery sorts. */
export const BENCHMARK_VERDICTS = ["strong", "partial", "avoid"] as const;

/** Each entry opens with its label in bold, as `docs/benchmarks/TEMPLATE.md` lays it out. */
const BENCHMARK_VERDICT_LABELS = {
    strong: "Strong reference",
    partial: "Take one thing",
    avoid: "Avoid",
} as const satisfies Record<BenchmarkVerdict, string>;

export const BENCHMARKS_PATH = "/docs/benchmarks/";

const FURNITURE = new Set(["readme", "template"]);

export interface BenchmarkPage {
    path: string;
    title?: string;
    description?: string;
    url?: string;
    kind?: string;
    verdict?: string;
}

const isVerdict = (value: string | undefined): value is BenchmarkVerdict =>
    (BENCHMARK_VERDICTS as readonly string[]).includes(value ?? "");

/** The page's first paragraph minus the label it opens with, which the verdict pill already shows. */
const sentenceOf = (description: string, verdict: BenchmarkVerdict | null): string => {
    const label = verdict ? `${BENCHMARK_VERDICT_LABELS[verdict]}.` : null;

    return label && description.startsWith(label)
        ? description.slice(label.length).trim()
        : description;
};

const idOf = (page: BenchmarkPage): string => page.path.slice(BENCHMARKS_PATH.length);

// The folder's README and TEMPLATE are documentation about the library, not entries
const isEntry = (page: BenchmarkPage): boolean => {
    const id = idOf(page);

    return page.path.startsWith(BENCHMARKS_PATH) && !id.includes("/") && !FURNITURE.has(id);
};

const toBenchmark = (page: BenchmarkPage): Benchmark => {
    const id = idOf(page);
    const verdict = isVerdict(page.verdict) ? page.verdict : null;

    return {
        path: page.path,
        id,
        title: stripLeadingEmoji(page.title ?? id),
        url: page.url ?? null,
        kind: page.kind ?? null,
        verdict,
        description: sentenceOf(page.description ?? "", verdict),
    };
};

/** One row per site. */
export const toBenchmarks = (pages: BenchmarkPage[]): Benchmark[] =>
    pages.filter(isEntry).map(toBenchmark);

/** Where the build serves an entry's screenshot; `docs/benchmarks/README.md` names it after the file. */
export const screenshotOf = (benchmark: Benchmark): string =>
    `${DOC_ASSETS}${BENCHMARKS_PATH}images/${benchmark.id}.webp`;

interface BenchmarkFilter {
    verdict?: BenchmarkVerdict | "all";
    kind?: string;
    search?: string;
}

export const filterBenchmarks = (benchmarks: Benchmark[], filter: BenchmarkFilter): Benchmark[] => {
    const needle = filter.search?.trim().toLowerCase() ?? "";

    return benchmarks.filter((benchmark) => {
        if (filter.verdict && filter.verdict !== "all" && benchmark.verdict !== filter.verdict)
            return false;
        if (filter.kind && filter.kind !== "all" && benchmark.kind !== filter.kind) return false;
        if (needle.length === 0) return true;

        return `${benchmark.title} ${benchmark.url ?? ""} ${benchmark.description}`
            .toLowerCase()
            .includes(needle);
    });
};

/** A verdict that didn't parse sorts last rather than under a guessed value. */
const verdictRank = (verdict: BenchmarkVerdict | null): number =>
    verdict === null ? BENCHMARK_VERDICTS.length : BENCHMARK_VERDICTS.indexOf(verdict);

export const sortBenchmarks = (benchmarks: Benchmark[]): Benchmark[] =>
    benchmarks
        .slice()
        .sort(
            (a, b) =>
                verdictRank(a.verdict) - verdictRank(b.verdict) || a.title.localeCompare(b.title),
        );

export const countByVerdict = (benchmarks: Benchmark[]): Record<BenchmarkVerdict, number> =>
    countBy(
        BENCHMARK_VERDICTS,
        benchmarks.map((benchmark) => benchmark.verdict),
    );

/** Every kind some entry carries, for the filter, in a stable order. */
export const kindsOf = (benchmarks: Benchmark[]): string[] => {
    const kinds = benchmarks.map(({ kind }) => kind).filter((kind) => kind !== null);

    return [...new Set(kinds)].sort((a, b) => a.localeCompare(b));
};
