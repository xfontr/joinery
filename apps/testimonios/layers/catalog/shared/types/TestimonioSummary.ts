import type { Picture } from "./Picture";
import type { Protagonist } from "./Protagonist";
import type { TestimonioKind } from "./TestimonioKind";
import type { Volumen } from "./Volumen";

export interface TestimonioSummary extends Protagonist {
    kind: TestimonioKind;
    slug: string;
    path: string;
    volumes: Volumen[];
    portrait?: Picture;
}
