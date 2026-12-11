/**
 * fix-commas: Remove trailing commas before } and ].
 * Must-isolate: runs before fix-keys. Applied only outside double-quoted strings.
 */
import { mapOutsideStrings } from "./scan.js";

export const fixCommas = (text: string): string =>
  mapOutsideStrings(text, (seg) => seg.replace(/,(\s*[}\]])/g, "$1"));
