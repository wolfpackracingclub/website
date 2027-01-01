import type { PAGES_QUERY_RESULT } from "./types";

type Section = NonNullable<PAGES_QUERY_RESULT[number]["sections"]>[number];

/** A page section as PAGES_QUERY returns it, by its Sanity type: `SectionOf<"hero">`. */
export type SectionOf<Type extends Section["_type"]> = Extract<Section, { _type: Type }>;

/** A `richText` field queried with the RICH_TEXT fragment. */
export type RichText = NonNullable<SectionOf<"cardCarousel">["description"]>;
