import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { repair } from "../../src/orchestrator.js";

// Strings with any code point (quotes, apostrophes, comment markers,
// separators, typographic quotes, emoji). Mirrors the Python property
// test_repair_is_identity_on_valid_json.
const anyText = fc.string({ unit: "binary", maxLength: 12 });
const { value } = fc.letrec((tie) => ({
  value: fc.oneof(
    { depthSize: "small" },
    fc.constant(null),
    fc.boolean(),
    fc.integer(),
    anyText,
    fc.array(tie("value"), { maxLength: 4 }),
    fc.dictionary(anyText, tie("value"), { maxKeys: 4 }),
  ),
}));

describe("property: repair is identity on valid JSON", () => {
  it("returns valid JSON unchanged, compact and pretty-printed", () => {
    fc.assert(
      fc.property(value, fc.constantFrom(undefined, 2), (v, indent) => {
        const text = JSON.stringify(v, null, indent);
        const result = repair(text, "json");
        expect(result.repaired).toBe(false);
        expect(result.strategiesApplied).toEqual([]);
        expect(result.raw).toBe(text);
        expect(result.data).toEqual(JSON.parse(text));
      }),
      { numRuns: 300 },
    );
  });

  it("treats the JSON literal null as a successful parse", () => {
    const result = repair("null", "json");
    expect(result.data).toBeNull();
    expect(result.repaired).toBe(false);
  });

  it("keeps astral characters such as emoji intact", () => {
    const result = repair('{"e": "\u{1F681}✅"}', "json");
    expect(result.data).toEqual({ e: "\u{1F681}✅" });
  });
});

describe("property: repair result is self-consistent", () => {
  it("raw strict-parses to data; repaired iff raw differs from input", () => {
    fc.assert(
      fc.property(fc.string({ unit: "binary", maxLength: 40 }), (text) => {
        let r: ReturnType<typeof repair>;
        try {
          r = repair(text, "json");
        } catch {
          return;
        }
        expect(JSON.parse(r.raw)).toEqual(r.data);
        expect(r.repaired).toBe(r.raw !== text);
        expect(r.repaired).toBe(r.strategiesApplied.length > 0);
      }),
      { numRuns: 500 },
    );
  });
});

describe("validateAndRepair: null result", () => {
  it("treats a repair to JSON null as valid data", async () => {
    const { validateAndRepair } = await import("../../src/orchestrator.js");
    const { validation, repair: r } = validateAndRepair("None", "json");
    expect(validation).toEqual({ valid: true, data: null });
    expect(r?.raw).toBe("null");
  });
});
