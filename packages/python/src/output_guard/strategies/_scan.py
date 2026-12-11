"""Shared scanner: keep strategies away from the contents of double-quoted strings.

Mirror of packages/ts/src/strategies/scan.ts.

Regex-based strategies (commas, keys, values, booleans, ellipsis) must only
rewrite JSON *structure*. Applied to raw text they also rewrite string values,
e.g. ``"True story"`` -> ``"true story"`` or ``"a,]"`` -> ``"a]"``. These helpers
split the text into string literals (copied verbatim) and the structural
segments between them (passed to the rewrite function).
"""

from __future__ import annotations

from collections.abc import Callable


def string_end(text: str, start: int) -> int:
    """Index just past the double-quoted string opening at ``start``.

    Backslash escapes are honoured. An unterminated string runs to the end.
    """
    i = start + 1
    n = len(text)
    while i < n:
        c = text[i]
        if c == "\\":
            i += 2
            continue
        if c == '"':
            return i + 1
        i += 1
    return n


def map_outside_strings(text: str, fn: Callable[[str], str]) -> str:
    """Apply ``fn`` to every segment outside double-quoted strings."""
    out: list[str] = []
    seg = 0
    i = 0
    n = len(text)
    while i < n:
        if text[i] == '"':
            out.append(fn(text[seg:i]))
            end = string_end(text, i)
            out.append(text[i:end])
            i = seg = end
            continue
        i += 1
    out.append(fn(text[seg:]))
    return "".join(out)
