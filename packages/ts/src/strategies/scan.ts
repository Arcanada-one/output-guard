/**
 * Shared scanner: keep strategies away from the contents of double-quoted strings.
 * Mirror of packages/python/src/output_guard/strategies/_scan.py.
 *
 * Regex-based strategies (commas, keys, values, booleans, ellipsis) must only
 * rewrite JSON structure. Applied to raw text they also rewrite string values,
 * e.g. "True story" -> "true story". These helpers split the text into string
 * literals (copied verbatim) and the structural segments between them.
 */

/** Index just past the double-quoted string opening at `start` (text length if unterminated). */
export const stringEnd = (text: string, start: number): number => {
  let i = start + 1;
  while (i < text.length) {
    const c = text[i];
    if (c === "\\") { i += 2; continue; }
    if (c === '"') return i + 1;
    i++;
  }
  return text.length;
};

/** Apply `fn` to every segment outside double-quoted strings. */
export const mapOutsideStrings = (text: string, fn: (segment: string) => string): string => {
  let out = "";
  let seg = 0;
  let i = 0;
  while (i < text.length) {
    if (text[i] === '"') {
      out += fn(text.slice(seg, i));
      const end = Math.min(stringEnd(text, i), text.length);
      out += text.slice(i, end);
      i = seg = end;
      continue;
    }
    i++;
  }
  return out + fn(text.slice(seg));
};
