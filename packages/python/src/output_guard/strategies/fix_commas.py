"""fix-commas: Remove trailing commas before } and ].

Mirror of packages/ts/src/strategies/fix-commas.ts.
"""

from __future__ import annotations

import re

from ._scan import map_outside_strings

_TRAILING = re.compile(r",(\s*[}\]])")


def fix_commas(text: str) -> str:
    return map_outside_strings(text, lambda seg: _TRAILING.sub(r"\1", seg))
