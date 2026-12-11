/**
 * json format: strict JSON parse; explicit jsonrepair helper.
 *
 * No lenient fallback in parseJson: a fallback would let validate() report
 * invalid text as valid and let repair() return data that `raw` does not
 * parse to. Repairs are the job of the reported strategy chain.
 */
import { jsonrepair } from "jsonrepair";
import { ParseError } from "../errors.js";

export const parseJson = (text: string): unknown => {
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new ParseError(`JSON parse failed: ${String(e)}`, e);
  }
};

export const repairJson = (text: string): string => {
  try {
    return jsonrepair(text);
  } catch (e) {
    throw new ParseError(`jsonrepair failed: ${String(e)}`, e);
  }
};
