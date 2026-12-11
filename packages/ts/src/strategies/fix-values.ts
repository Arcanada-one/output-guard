/**
 * fix-values: Replace bare non-standard values (NaN, Infinity, -Infinity, undefined)
 * with null. Safe strategy, no ordering constraint. Applied only outside double-quoted strings.
 */
import { mapOutsideStrings } from "./scan.js";

export const fixValues = (text: string): string =>
  mapOutsideStrings(text, (seg) =>
    seg
      .replace(/:\s*-Infinity\b/g, ": null")
      .replace(/:\s*Infinity\b/g, ": null")
      .replace(/:\s*NaN\b/g, ": null")
      .replace(/:\s*undefined\b/g, ": null"));
