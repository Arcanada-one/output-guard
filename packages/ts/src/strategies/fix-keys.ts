/**
 * fix-keys: Quote bare (unquoted) object keys.
 * Must-isolate: runs after fix-quotes.
 * Handles simple ASCII identifiers only; applied only outside double-quoted strings.
 */
import { mapOutsideStrings } from "./scan.js";

export const fixKeys = (text: string): string =>
  mapOutsideStrings(text, (seg) =>
    seg.replace(
      /([{,\n\r]\s*)([A-Za-z_$][\w$]*)(\s*):/g,
      (_, prefix: string, key: string, space: string) => `${prefix}"${key}"${space}:`,
    ));
