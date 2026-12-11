# Changelog

## 0.2.0 (Python and TypeScript)

Correctness release. Previously, `repair()` could silently change *valid* model output, and `validate()` could report invalid output as valid. All fixes are mirrored in both packages and pinned by shared fixtures.

### Behaviour change

- **JSON parsing is strict; no hidden lenient fallback.** `parse_json` / `parseJson` used to fall back silently to `json-repair` / `jsonrepair`. This had three effects:
  - `validate('{"total": twelve}')` returned `valid=True` with data `{"total": "twelve"}`;
  - `repair()` returned invented data with `repaired=False` and no strategies reported;
  - Python and TypeScript disagreed, because the two libraries differ: `{"a": }` gave `""` vs `null`, and `hello` gave an error vs `"hello"`.

  Now `validate()` is strict, and every change `repair()` makes comes from a reported strategy. Inputs that previously "succeeded" only through the hidden fallback now raise `ParseError`. On a 5,869-case corpus of realistic LLM outputs, no legitimate recovery depended on the fallback. The explicit helpers `repair_json` / `repairJson` are unchanged.
- **Result invariant**, enforced by tests in both packages:
  - on success, `raw` strict-parses to `data`;
  - `repaired` is true exactly when `raw` differs from the input, and exactly when `strategies_applied` is non-empty.

### Fixed

- **Valid input is returned untouched.** `repair()` now strict-parses first and returns the input with `repaired = false` and no strategies applied. Before, every input ran through all strategies.
- **Pretty-printed JSON corrupted** (`fix-inner-quotes`). A newline after a closing quote was not treated as whitespace, so `{\n  "a": "x"\n}` parsed as `{"a": "x\""}`: the value silently gained a quote.
- **String contents rewritten** (`fix-booleans`, `fix-keys`, `fix-commas`, `fix-values`, `fix-ellipsis`). Text inside string values was rewritten, e.g. `"None of this is True"` → `"null of this is true"`, and `"a, b, }"` lost its comma. These strategies now skip string literals.
- **Apostrophes and typographic quotes inside strings rewritten** (`fix-quotes`). Single-quoted strings are now converted with escapes handled (`'it\'s'` → `"it's"`, inner `"` escaped). Typographic quotes are only treated as delimiters outside strings.
- **Comment markers inside single-quoted strings** (`remove-comments`). `{'note': '# TODO'}` lost its value.
- **TypeScript: emoji destroyed** (`fix-encoding`). The lone-surrogate regex matched both halves of every astral character. It now replaces only unpaired surrogates.
- **TypeScript: JSON `null` treated as a parse failure.** `null` was the internal failure marker, so `repair("null")` failed. A unique sentinel is now used.
- **Python: a repair to JSON `null` reported as failure.** `validate_and_repair("None")` returned `valid=False, "Repair produced no data"`; TypeScript returned `valid=True, data=null`.
- **Python: `__version__` reported `0.1.0`.** It is now read from package metadata.

### Added

- TypeScript parity test (`tests/parity`) that runs `fixtures-shared` against the TS strategies, as CONTRIBUTING already required.
- Identity property tests (Hypothesis / fast-check) covering arbitrary Unicode strings, compact and pretty-printed.
- Shared fixture cases reproducing each bug above, and orchestrator-level shared fixtures (`fixtures-shared/orchestrator/repair-json.jsonl`) that pin `raw`, `data`, `repaired`, `strategies_applied` and `pass` in both packages.

### Changed

- The fixture `fix-booleans: {"label": "True"}` now expects the string to be kept. It previously encoded the documented limitation that has now been fixed.

### Known limitations

- `fix-encoding` replaces `Ċ` and `Ġ` (GPT tokeniser artefacts) everywhere, including inside string values. This applies only on the repair path: valid input is never touched. Text that legitimately contains these letters, such as Maltese, can be altered when the same output also needs a repair.
- `parse()` raises `SchemaValidationError` (not `ParseError`) when the text cannot be parsed. Both packages behave the same; this is unchanged.
