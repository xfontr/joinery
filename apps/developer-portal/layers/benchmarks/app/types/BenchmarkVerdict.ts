import type { BENCHMARK_VERDICTS } from "#layers/benchmarks/app/utils/benchmarks.ts";

export type BenchmarkVerdict = (typeof BENCHMARK_VERDICTS)[number];
