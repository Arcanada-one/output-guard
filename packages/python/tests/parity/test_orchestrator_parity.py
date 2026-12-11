"""Parity gate for the orchestrator: fixtures-shared/orchestrator/*.jsonl.

Each case pins raw, data, repaired, strategies and pass for repair(text, "json"),
or ok=false when repair must raise ParseError. The TS suite runs the same file.
"""
from __future__ import annotations

import json
from pathlib import Path

import pytest

from output_guard import repair
from output_guard.errors import ParseError

_PATH = (
    Path(__file__).resolve().parents[4] / "fixtures-shared" / "orchestrator" / "repair-json.jsonl"
)
_CASES = [json.loads(line) for line in _PATH.read_text(encoding="utf-8").splitlines() if line]


@pytest.mark.parametrize("case", _CASES, ids=[repr(c["in"])[:40] for c in _CASES])
def test_orchestrator_parity(case: dict[str, object]) -> None:
    text = case["in"]
    assert isinstance(text, str)
    if not case["ok"]:
        with pytest.raises(ParseError):
            repair(text, "json")
        return
    r = repair(text, "json")
    assert r.raw == case["raw"]
    assert r.data == case["data"]
    assert r.repaired == case["repaired"]
    assert r.strategies_applied == case["strategies"]
    assert r.pass_ == case["pass"]
