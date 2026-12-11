"""fix-quotes: Normalise smart quotes and convert single-quoted strings to double.

Mirror of packages/ts/src/strategies/fix-quotes.ts.

Only quote characters used as string *delimiters* are rewritten. The contents
of an ASCII double-quoted string are copied verbatim, so apostrophes
(``"it's"``), typographic quotes and other quote characters inside valid
string values are never changed.
"""

from __future__ import annotations

from ._scan import string_end

# Smart double-quote delimiters: opener -> accepted closers.
_DQ_OPEN = {"“": "”“‟", "”": "”“", "„": "“”‟", "‟": "”“‟", "«": "»", "»": "«»"}
# Smart single-quote delimiters: opener -> accepted closers.
_SQ_OPEN = {"‘": "’‘'", "‛": "’‘'", "‹": "›", "’": "’", "›": "›‹"}


def _quoted(text: str, i: int, closers: str, out: list[str]) -> int:
    """Emit a double-quoted string for content starting at ``i`` until a closer."""
    n = len(text)
    out.append('"')
    while i < n:
        c = text[i]
        if c == "\\":
            nxt = text[i + 1] if i + 1 < n else ""
            if nxt == "'":
                out.append("'")
                i += 2
                continue
            out.append(text[i : i + 2])
            i += 2
            continue
        if c in closers:
            out.append('"')
            return i + 1
        if c == '"':
            out.append('\\"')
            i += 1
            continue
        out.append(c)
        i += 1
    return i


def fix_quotes(text: str) -> str:
    out: list[str] = []
    i = 0
    n = len(text)
    while i < n:
        ch = text[i]
        if ch == '"':
            end = string_end(text, i)
            out.append(text[i:end])
            i = end
        elif ch == "'":
            i = _quoted(text, i + 1, "'", out)
        elif ch in _DQ_OPEN:
            i = _quoted(text, i + 1, _DQ_OPEN[ch], out)
        elif ch in _SQ_OPEN:
            i = _quoted(text, i + 1, _SQ_OPEN[ch], out)
        else:
            out.append(ch)
            i += 1
    return "".join(out)
