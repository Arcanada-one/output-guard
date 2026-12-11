/**
 * Parity gate: every strategy must reproduce fixtures-shared byte for byte.
 * Mirror of packages/python/tests/parity/test_strategies_parity.py; both suites
 * read the same fixtures-shared/strategies/<name>/cases.jsonl files.
 */
import { readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { CANONICAL_ORDER } from "../../src/strategies/index.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../../../fixtures-shared/strategies");

const loadCases = (name: string): Array<{ in: string; out: string }> => {
  const path = join(ROOT, name, "cases.jsonl");
  if (!existsSync(path)) return [];
  return readFileSync(path, "utf8")
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => JSON.parse(line) as { in: string; out: string });
};

describe("strategy parity with fixtures-shared", () => {
  for (const { name, fn } of CANONICAL_ORDER) {
    it(name, () => {
      const cases = loadCases(name);
      expect(cases.length, `no fixtures for ${name}`).toBeGreaterThan(0);
      for (const c of cases) {
        expect(fn(c.in), `${name} parity drift on ${JSON.stringify(c.in)}`).toBe(c.out);
      }
    });
  }
});
