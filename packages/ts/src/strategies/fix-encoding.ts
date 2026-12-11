/**
 * fix-encoding: Replace BOM, token-splitter Unicode surrogates, and
 * the most common GPT tokeniser artefacts (Ċ = Ċ → \n, Ġ = Ġ → space).
 * Runs FIRST — before all other strategies.
 */
export const fixEncoding = (text: string): string => {
  let result = text;
  // BOM
  if (result.charCodeAt(0) === 0xfeff) {
    result = result.slice(1);
  }
  // GPT tokeniser artefacts: Ċ (Ċ) → newline, Ġ (Ġ) → space
  result = result.replace(/Ċ/g, "\n").replace(/Ġ/g, " ");
  // Lone (unpaired) surrogates → replacement character. JS strings are
  // UTF-16, so a valid astral character (emoji, CJK ext.) is a high+low pair
  // and must be left intact; only halves without a partner are replaced.
  result = result.replace(
    /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g,
    "\uFFFD",
  );
  return result;
};
