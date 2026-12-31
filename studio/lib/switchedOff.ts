import type { ValidationContext } from "sanity";

// Whether the field being checked is inside something with its "On" switch off (a banner).
// Its rules are skipped then, so unfinished work can be saved by switching it off.
export function isSwitchedOff(context?: ValidationContext): boolean {
  let value: unknown = context?.document;
  for (const segment of context?.path ?? []) {
    if (Array.isArray(value)) {
      value =
        typeof segment === "object" && "_key" in segment
          ? value.find((item) => item?._key === segment._key)
          : value[Number(segment)];
    } else {
      value = (value as Record<string, unknown> | undefined)?.[String(segment)];
    }
    if ((value as { enabled?: boolean } | undefined)?.enabled === false) return true;
  }
  return false;
}
