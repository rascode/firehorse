// Firehorse's token resolver: applies tokens.resolver.json (W3C Design Tokens 2025.10, Resolver module) to
// tokens.json, so a tool gets the tokens for one choice per modifier, for example the light scheme with compact
// density. No Node built-ins and no file reads: the caller passes both documents in, so it runs in a browser too.
// Shipped as firehorse-tokens/resolve (staged by stage-tools.mjs); the build (tokens-dtcg.mjs) and its test use it here.

export const EXT = "design.firehorse";

/** @typedef {Record<string, any>} TokenTree A tokens.json document, or any group of tokens in one. */
/** @typedef {{ modifiers?: Record<string, { default: string, contexts: Record<string, TokenTree[]> }>, sets?: Record<string, { sources: Array<TokenTree | { $ref: string }> }>, resolutionOrder?: Array<{ $ref: string }> }} ResolverDocument tokens.resolver.json. */
/** @typedef {{ $value: unknown, $type: string | null, tier: string | undefined, group: string | undefined, path: string }} FlatToken */

/** Lays a source over a tree: a token replaces a token, a group merges into a group. */
const merge = (into, src) => {
  for (const [k, v] of Object.entries(src)) {
    if (k === "$extensions" && into !== src) continue;
    if (v && typeof v === "object" && !("$value" in v) && !Array.isArray(v)) merge((into[k] ??= {}), v);
    else into[k] = structuredClone(v);
  }
  return into;
};

/**
 * Every modifier, its choices and its default: { scheme: { default: "dark", contexts: ["dark", "light"] }, … }.
 * @param {ResolverDocument} resolver
 * @returns {Record<string, { default: string, contexts: string[] }>}
 */
export const modifiersOf = (resolver) =>
  Object.fromEntries(Object.entries(resolver.modifiers ?? {}).map(([name, m]) => [name, { default: m.default, contexts: Object.keys(m.contexts) }]));

/**
 * The token tree for one choice per modifier (a modifier left out takes its default).
 * resolveTokens(tokens, resolver, { scheme: "light", density: "compress" })
 * A source that is a $ref to a file (the resolver's "tokens.json") is the tokens document passed in.
 * Throws on a modifier or a context the resolver does not have.
 * @param {TokenTree} tokens tokens.json
 * @param {ResolverDocument} resolver tokens.resolver.json
 * @param {Record<string, string>} [inputs] one context per modifier, such as { scheme: "light" }
 * @returns {TokenTree}
 */
export const resolveTokens = (tokens, resolver, inputs = {}) => {
  const mods = resolver.modifiers ?? {};
  for (const [name, choice] of Object.entries(inputs)) {
    if (!mods[name]) throw new Error(`No modifier "${name}". Modifiers: ${Object.keys(mods).join(", ")}`);
    if (!mods[name].contexts[choice]) throw new Error(`Modifier "${name}" has no context "${choice}". Contexts: ${Object.keys(mods[name].contexts).join(", ")}`);
  }
  const lay = (tree, source) => {
    if (typeof source?.$ref !== "string") return merge(tree, source);
    if (source.$ref.startsWith("#")) throw new Error(`resolveTokens: in-document $ref ${source.$ref} is not supported`);
    return merge(tree, tokens);
  };
  const tree = {};
  for (const { $ref } of resolver.resolutionOrder ?? []) {
    const [kind, name] = $ref.replace(/^#\//, "").split("/");
    if (kind === "sets") for (const s of resolver.sets[name].sources) lay(tree, s);
    else if (kind === "modifiers") for (const s of mods[name].contexts[inputs[name] ?? mods[name].default]) lay(tree, s);
    else throw new Error(`resolveTokens: resolutionOrder entry ${$ref} is not a set or a modifier`);
  }
  return tree;
};

/**
 * tokens.json (or a resolved tree) as a flat map by CSS variable: { "--fh-gray-950": { $value, $type, tier, group, path } }.
 * @param {TokenTree} doc
 * @returns {Record<string, FlatToken>}
 */
export const flattenTokens = (doc) => {
  const out = {};
  const walk = (o, path) => {
    for (const [k, v] of Object.entries(o)) {
      if (k.startsWith("$") && k !== "$root") continue;
      if (v && typeof v === "object" && "$value" in v) {
        const f = v.$extensions?.[EXT] ?? {};
        out[f.var ?? [...path, k].join("-")] = { $value: "css" in f ? f.css : v.$value, $type: v.$type ?? null, tier: f.tier, group: f.group, path: [...path, k].join(".") };
      } else if (v && typeof v === "object") walk(v, [...path, k]);
    }
  };
  walk(doc, []);
  return out;
};
