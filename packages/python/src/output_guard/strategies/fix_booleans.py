"""fix-booleans: Replace Python booleans (True/False/None) with JSON equivalents.

Mirror of packages/ts/src/strategies/fix-booleans.ts. Word-boundary based and
applied only outside double-quoted strings, so ``"x True y"`` stays unchanged.
"""

from __future__ import annotations

import re

from ._scan import map_outside_strings

_TRUE = re.compile(r"\bTrue\b", re.ASCII)
_FALSE = re.compile(r"\bFalse\b", re.ASCII)
_NONE = re.compile(r"\bNone\b", re.ASCII)


def _rewrite(text: str) -> str:
    result = _TRUE.sub("true", text)
    result = _FALSE.sub("false", result)
    result = _NONE.sub("null", result)
    return result


def fix_booleans(text: str) -> str:
    return map_outside_strings(text, _rewrite)
