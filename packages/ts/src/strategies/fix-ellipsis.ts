/**
 * fix-ellipsis: Remove placeholder ellipsis (...) from arrays and objects.
 * e.g. [1, 2, ...] → [1, 2]
 * Safe strategy; runs before fix-closers. Applied only outside double-quoted strings.
 */
import { mapOutsideStrings } from "./scan.js";

export const fixEllipsis = (text: string): string =>
  mapOutsideStrings(text, (seg) =>
    seg
      .replace(/,\s*\.\.\.\s*(?=[}\]])/g, "")
      .replace(/,\s*…\s*(?=[}\]])/g, "")
      // Also handle [...] where ... is the only element
      .replace(/\[\s*\.\.\.\s*\]/g, "[]")
      .replace(/\[\s*…\s*\]/g, "[]"));
