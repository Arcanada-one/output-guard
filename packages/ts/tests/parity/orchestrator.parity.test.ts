import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { ParseError } from "../../src/errors.js";
import { repair } from "../../src/orchestrator.js";

// Same file as packages/python/tests/parity/test_orchestrator_parity.py.
const here = dirname(fileURLToPath(import.meta.url));
const path = resolve(here, "../../../../fixtures-shared/orchestrator/repair-json.jsonl");

interface Case {
  in: string;
  ok: boolean;
  raw?: string;
  data?: unknown;
  repaired?: boolean;
  strategies?: string[];
  pass?: string;
}

const cases: Case[] = readFileSync(path, "utf8")
  .split("\n")
  .filter((l) => l.trim() !== "")
  .map((l) => JSON.parse(l) as Case);

describe("orchestrator parity with fixtures-shared", () => {
  it.each(cases.map((c) => [JSON.stringify(c.in).slice(0, 40), c] as const))("%s", (_id, c) => {
    if (!c.ok) {
      expect(() => repair(c.in, "json")).toThrow(ParseError);
      return;
    }
    const r = repair(c.in, "json");
    expect(r.raw).toBe(c.raw);
    expect(r.data).toEqual(c.data);
    expect(r.repaired).toBe(c.repaired);
    expect(r.strategiesApplied).toEqual(c.strategies);
    expect(r.pass).toBe(c.pass);
  });
});
