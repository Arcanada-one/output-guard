/**
 * fix-booleans: Replace Python-style booleans (True, False, None) with
 * JSON equivalents (true, false, null). Safe strategy.
 * Word-boundary based and applied only outside double-quoted strings,
 * so "x True y" stays unchanged.
 */
import { mapOutsideStrings } from "./scan.js";

export const fixBooleans = (text: string): string =>
  mapOutsideStrings(text, (seg) =>
    seg
      .replace(/\bTrue\b/g, "true")
      .replace(/\bFalse\b/g, "false")
      .replace(/\bNone\b/g, "null"));
