export interface CodeInfo { kind: string; name: string; aliases?: string[] }
export interface UnitInfo {
  name: string;
  base: string;
  main: string;
  sizeAttr?: string;
  use: Record<string, { class?: string; attr?: [string, string] }>;
}
export interface ParsedCode {
  ok: boolean;
  input: string;
  /** "new" for a short code, "old" for an Index code such as BTN-2.2 (not interpreted). */
  status: "new" | "old";
  unit: string;
  effective: { version?: string; size?: string; extras?: string[] };
  /** The code as it stands after the class list replaced the ID's version or size. */
  effectiveCode: string;
  classes: string[];
  attrs: Record<string, string>;
  /** Plain-words errors; an unknown code lists the codes that fit. */
  errors: string[];
}
export const CODES: Record<string, CodeInfo>;
export const UNITS: Record<string, UnitInfo>;
/** A code or its plain name ("solid") to the code; "" when it is in no list. */
export function lookup(token: string): string;
/** Every code a unit accepts, with kind and plain name (all units for an unknown unit). */
export function listCodes(unit: string): { code: string; kind: string; name: string }[];
export function parseCode(text: string): ParsedCode;
/** Adds the classes and attributes; an fh- class already on the element wins over the ID. */
export function applyCode(el: Element, text?: string | null): ParsedCode;
export function applyCodes(root?: ParentNode): ParsedCode[];
