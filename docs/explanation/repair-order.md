# Repair order — two-pass orchestrator

## Problem

Strategies (`fix-quotes`, `fix-commas`, `fix-keys`, …) are non-commutative. Applying them in the wrong order, or in a single-pass sequence, can amplify damage. Reference: Corder's `fix-quotes × fix-commas` interaction bug.

## Decision

**Two-pass orchestrator with a strict-parse fast path.**

0. **Fast path — strict parse.** If the input already parses strictly (for JSON: `JSON.parse` / `json.loads` with `NaN`/`Infinity` rejected), it is returned as-is: `repaired = false`, `strategies_applied = []`, `pass = "A"`, schema still validated. No strategy ever touches valid input, so valid output can never be corrupted by a repair.

   Parsing is strict at every step: there is no hidden lenient fallback inside the parser, so every change to the input is made by a strategy listed in `strategies_applied`, and on success `raw` strict-parses to `data`.
1. **Pass A — combined apply.** Run the full strategy chain in declared order, single pass. Most production failures (markdown fences, trailing commas, Python booleans) are independent and clean up in one shot. Fast path: ~250µs median.
2. **Pass B — isolating fallback.** If Pass A output fails schema validation, replay each strategy in isolation against the original input, picking the first repair that schema-validates. Slower (~3ms worst case) but interaction-safe.
3. **Exhausted.** Both passes failed → `RepairReport.pass = "exhausted"` + `final_valid = false`.

## String awareness

Every strategy that rewrites tokens (`fix-booleans`, `fix-keys`, `fix-commas`, `fix-values`, `fix-ellipsis`, `fix-quotes`, `remove-comments`) operates only outside double-quoted string literals (`_scan.py` / `scan.ts`: `string_end`, `map_outside_strings`). Text such as `"None of this is True"`, `"it's"`, `"a, b, }"` or `'# TODO'` inside a value is never rewritten. `fix-encoding` replaces only *unpaired* UTF-16 surrogates in TypeScript, so emoji and other astral characters survive.

These invariants are enforced by identity property tests in both packages (`tests/property`): any valid JSON value, compact or pretty-printed, must round-trip through `repair()` unchanged.

## Mandatory post-parse schema validate

The orchestrator **never** returns success without a schema check, even on syntactically-valid output. This closes failure mode F1 (semantically-wrong JSON that parses fine but breaks downstream).

## Observability

`RepairReport.pass: "A" | "B" | "exhausted"` surfaces which path produced the result. Prometheus counter `mc_repair_retries_total{provider, format, outcome}` aggregates this in Model Connector.

## Rejected alternatives

- **O1 fixed sequential single-pass** — brittle on strategy interactions (Corder bug).
- **O3 DAG with pre/post invariants** — breaks TS↔Python byte-equal parity tractability.
- **O4 property-based fuzzer** — originally deferred; an identity property test now guards the fast path and string awareness.

See full tradeoff matrix in the linked creative document.
