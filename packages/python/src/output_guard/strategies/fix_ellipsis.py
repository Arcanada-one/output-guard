"""fix-ellipsis: Remove placeholder ellipsis from arrays/objects.

Mirror of packages/ts/src/strategies/fix-ellipsis.ts.
"""

from __future__ import annotations

import re

from ._scan import map_outside_strings

_COMMA_DOTS_BEFORE_CLOSE = re.compile(r",\s*\.\.\.\s*(?=[}\]])")
_COMMA_UC_BEFORE_CLOSE = re.compile(r",\s*…\s*(?=[}\]])")
_ONLY_DOTS_ARRAY = re.compile(r"\[\s*\.\.\.\s*\]")
_ONLY_UC_ARRAY = re.compile(r"\[\s*…\s*\]")


def _rewrite(text: str) -> str:
    result = _COMMA_DOTS_BEFORE_CLOSE.sub("", text)
    result = _COMMA_UC_BEFORE_CLOSE.sub("", result)
    result = _ONLY_DOTS_ARRAY.sub("[]", result)
    result = _ONLY_UC_ARRAY.sub("[]", result)
    return result


def fix_ellipsis(text: str) -> str:
    return map_outside_strings(text, _rewrite)
