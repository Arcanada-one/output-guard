# Changelog

## Python 0.1.4 / TypeScript 0.1.6

Correctness release. Previously, `repair()` could silently change *valid* model output. All fixes are mirrored in both packages and pinned by shared fixtures.

### Fixed

- **Valid input is returned untouched.** `repair()` now strict-parses first and returns the input with `repaired = false` and no strategies applied. Before, every input ran through all strategies.
- **Pretty-printed JSON corrupted** (`fix-inner-quotes`). A newline after a closing quote was not treated as whitespace, so `{\n  "a": "x"\n}` parsed as `{"a": "x\""}`: the value silently gained a quote.
- **String contents rewritten** (`fix-booleans`, `fix-keys`, `fix-commas`, `fix-values`, `fix-ellipsis`). Text inside string values was rewritten, e.g. `"None of this is True"` → `"null of this is true"`, and `"a, b, }"` lost its comma. These strategies now skip string literals.
- **Apostrophes and typographic quotes inside strings rewritten** (`fix-quotes`). Single-quoted strings are now converted with escapes handled (`'it\'s'` → `"it's"`, inner `"` escaped). Typographic quotes are only treated as delimiters outside strings.
- **Comment markers inside single-quoted strings** (`remove-comments`). `{'note': '# TODO'}` lost its value.
- **TypeScript: emoji destroyed** (`fix-encoding`). The lone-surrogate regex matched both halves of every astral character. It now replaces only unpaired surrogates.
- **TypeScript: JSON `null` treated as a parse failure.** `null` was the internal failure marker, so `repair("null")` failed. A unique sentinel is now used.
- **Python: `__version__` reported `0.1.0`.** It is now read from package metadata.

### Added

- TypeScript parity test (`tests/parity`) that runs `fixtures-shared` against the TS strategies, as CONTRIBUTING already required.
- Identity property tests (Hypothesis / fast-check) covering arbitrary Unicode strings, compact and pretty-printed.
- Shared fixture cases reproducing each bug above.

### Changed

- The fixture `fix-booleans: {"label": "True"}` now expects the string to be kept. It previously encoded the documented limitation that has now been fixed.
