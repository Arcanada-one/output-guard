"""json format: strict JSON parse; explicit json-repair helper.

Mirror of packages/ts/src/formats/json.ts.
"""

from __future__ import annotations

import json
from typing import Any

from json_repair import repair_json as _json_repair

from ..errors import ParseError


def _reject_constant(name: str) -> Any:
    raise ValueError(f"non-standard JSON constant: {name}")


def parse_json(text: str) -> Any:
    """Strict JSON parse (RFC 8259; NaN/Infinity rejected, as in JSON.parse).

    No lenient fallback: a fallback here would let ``validate()`` report
    invalid text as valid and let ``repair()`` return data that ``raw`` does
    not parse to. Repairs are the job of the reported strategy chain.
    """
    try:
        return json.loads(text, parse_constant=_reject_constant)
    except (json.JSONDecodeError, ValueError) as e:
        raise ParseError(f"JSON parse failed: {e}", e) from e


def repair_json(text: str) -> str:
    try:
        return _json_repair(text)
    except (ValueError, TypeError) as e:
        raise ParseError(f"json-repair failed: {e}", e) from e
