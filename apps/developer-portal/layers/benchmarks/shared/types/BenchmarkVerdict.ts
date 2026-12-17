import type { BENCHMARK_VERDICTS } from "#layers/benchmarks/shared/benchmarks.ts";

export type BenchmarkVerdict = (typeof BENCHMARK_VERDICTS)[number];
