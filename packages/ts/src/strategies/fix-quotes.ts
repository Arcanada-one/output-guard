/**
 * fix-quotes: Replace single-quoted keys/values and Unicode smart quotes with ASCII double quotes.
 * Must-isolate: runs before fix-keys and fix-inner-quotes.
 * Mirror of packages/python/src/output_guard/strategies/fix_quotes.py.
 *
 * Only quote characters used as string delimiters are rewritten. The contents of an
 * ASCII double-quoted string are copied verbatim, so apostrophes ("it's"), typographic
 * quotes and other quote characters inside valid string values are never changed.
 */
import { stringEnd } from "./scan.js";

/** Smart double-quote delimiters: opener -> accepted closers. */
const DQ_OPEN: Record<string, string> = {
  "“": "”“‟", "”": "”“", "„": "“”‟",
  "‟": "”“‟", "«": "»", "»": "«»",
};
/** Smart single-quote delimiters: opener -> accepted closers. */
const SQ_OPEN: Record<string, string> = {
  "‘": "’‘'", "‛": "’‘'", "‹": "›",
  "’": "’", "›": "›‹",
};

/** Emit a double-quoted string for content starting at `start` until a closer. */
const quoted = (text: string, start: number, closers: string): [string, number] => {
  let out = '"';
  let i = start;
  while (i < text.length) {
    const c = text.charAt(i);
    if (c === "\\") {
      if (text[i + 1] === "'") { out += "'"; i += 2; continue; }
      out += text.slice(i, i + 2);
      i += 2;
      continue;
    }
    if (closers.includes(c)) return [out + '"', i + 1];
    if (c === '"') { out += '\\"'; i++; continue; }
    out += c;
    i++;
  }
  return [out, i];
};

export const fixQuotes = (text: string): string => {
  let out = "";
  let i = 0;
  while (i < text.length) {
    const ch = text.charAt(i);
    let closers: string | undefined;
    if (ch === '"') {
      const end = stringEnd(text, i);
      out += text.slice(i, end);
      i = end;
      continue;
    }
    if (ch === "'") closers = "'";
    else closers = DQ_OPEN[ch] ?? SQ_OPEN[ch];
    if (closers === undefined) { out += ch; i++; continue; }
    const [chunk, next] = quoted(text, i + 1, closers);
    out += chunk;
    i = next;
  }
  return out;
};
