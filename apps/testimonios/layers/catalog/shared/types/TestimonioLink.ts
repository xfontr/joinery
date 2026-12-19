import type { TestimonioSummary } from "./TestimonioSummary";

export type TestimonioLink = Pick<TestimonioSummary, "name" | "path">;
