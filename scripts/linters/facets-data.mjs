/**
 * RIG facet vocabulary + rule publish + layer defaults.
 * Match policy: every required facet on the rule must be on the unit; optional never gates.
 *
 * Key grammar (same inheritance model as levers): rooted at the Firehorse recording level,
 * then dot descendants — `{level}` for the layer itself, `{level}.{ns}.{slug}` for the rest.
 * recording_level_key = Firehorse level that records/owns the facet (public level landing table).
 */

export const FACET_NAMESPACES = ["layer", "kind", "surface", "a11y", "motion", "pattern", "scope", "value"];

/** The level key that makes a semantic type a facet unit (migration 519): unit_id = semantic_type_key, value facets only. */
export const SEMANTIC_TYPE_UNIT = "semantic_types";

/**
 * A semantic type's value facets (components.value.*) from the export (semantic_type_facets, migration 519).
 * @param {{ semantic_type_facets?: Record<string, Array<string | { key: string }>> }} exp
 * @param {string | null | undefined} typeKey
 */
export function valueFacetsOf(exp, typeKey) {
  if (!typeKey) return [];
  return (exp.semantic_type_facets?.[typeKey] ?? []).map((f) => (typeof f === "string" ? f : f.key));
}

/** @param {string} level @param {...string} parts */
export function facetKey(level, ...parts) {
  return parts.length ? `${level}.${parts.join(".")}` : level;
}

/** @type {Array<{ key: string, namespace: string, label: string, description: string, recording_level_key: string, sort_order: number }>} */
export const FACETS = [
  // layer roots — key === recording level (inheritance root)
  { key: "settings", namespace: "layer", label: "Settings", description: "Unit lives at Settings.", recording_level_key: "settings", sort_order: 10 },
  { key: "segments", namespace: "layer", label: "Segments", description: "Unit lives at Segments.", recording_level_key: "segments", sort_order: 20 },
  { key: "composites", namespace: "layer", label: "Composites", description: "Unit lives at Composites.", recording_level_key: "composites", sort_order: 30 },
  { key: "components", namespace: "layer", label: "Components", description: "Unit lives at Components.", recording_level_key: "components", sort_order: 40 },
  { key: "structures", namespace: "layer", label: "Structures", description: "Unit lives at Structures.", recording_level_key: "structures", sort_order: 50 },
  { key: "templates", namespace: "layer", label: "Templates", description: "Unit lives at Templates.", recording_level_key: "templates", sort_order: 60 },
  { key: "templates.themes", namespace: "layer", label: "Themes", description: "Theme envelope context.", recording_level_key: "templates", sort_order: 70 },

  // kind — recorded where that kind of unit is composed
  { key: "segments.kind.control", namespace: "kind", label: "Control", description: "Buttons, links, toggles.", recording_level_key: "segments", sort_order: 110 },
  { key: "composites.kind.form", namespace: "kind", label: "Form", description: "Fields, labels, validation.", recording_level_key: "composites", sort_order: 120 },
  { key: "components.kind.overlay", namespace: "kind", label: "Overlay", description: "Dialogs, menus, sheets.", recording_level_key: "components", sort_order: 130 },
  { key: "components.kind.feedback", namespace: "kind", label: "Feedback", description: "Notices, status, progress.", recording_level_key: "components", sort_order: 140 },
  { key: "components.kind.data", namespace: "kind", label: "Data", description: "Tables, lists, metrics.", recording_level_key: "components", sort_order: 150 },
  { key: "structures.kind.nav", namespace: "kind", label: "Navigation", description: "Nav, crumbs, tabs.", recording_level_key: "structures", sort_order: 160 },
  { key: "composites.kind.content", namespace: "kind", label: "Content", description: "Copy, media, entries.", recording_level_key: "composites", sort_order: 170 },
  { key: "templates.kind.chrome", namespace: "kind", label: "Chrome", description: "Bars, rails, page frame.", recording_level_key: "templates", sort_order: 180 },

  // surface
  { key: "segments.surface.interactive", namespace: "surface", label: "Interactive", description: "Receives pointer/keyboard.", recording_level_key: "segments", sort_order: 210 },
  { key: "structures.surface.reading", namespace: "surface", label: "Reading", description: "Long-form readable content.", recording_level_key: "structures", sort_order: 220 },
  { key: "settings.surface.decorative", namespace: "surface", label: "Decorative", description: "Non-interactive ornament.", recording_level_key: "settings", sort_order: 230 },

  // a11y
  { key: "segments.a11y.focus", namespace: "a11y", label: "Focus", description: "Focus ring / keyboard chrome.", recording_level_key: "segments", sort_order: 310 },
  { key: "composites.a11y.label", namespace: "a11y", label: "Label", description: "Visible/programmatic labels.", recording_level_key: "composites", sort_order: 320 },
  { key: "segments.a11y.name", namespace: "a11y", label: "Accessible name", description: "Name/role/value for controls.", recording_level_key: "segments", sort_order: 330 },
  { key: "components.a11y.status", namespace: "a11y", label: "Status", description: "Live regions / status messages.", recording_level_key: "components", sort_order: 340 },
  { key: "templates.a11y.landmark", namespace: "a11y", label: "Landmark", description: "Regions and headings.", recording_level_key: "templates", sort_order: 350 },
  { key: "segments.a11y.pointer", namespace: "a11y", label: "Pointer", description: "Pointer cancellation / targets.", recording_level_key: "segments", sort_order: 360 },
  { key: "templates.a11y.bypass", namespace: "a11y", label: "Bypass", description: "Skip repeated blocks.", recording_level_key: "templates", sort_order: 370 },
  { key: "settings.a11y.bidi", namespace: "a11y", label: "Bidirectional", description: "RTL / logical properties.", recording_level_key: "settings", sort_order: 380 },

  // motion
  { key: "components.motion.enter", namespace: "motion", label: "Enter motion", description: "Enter/exit transitions.", recording_level_key: "components", sort_order: 410 },
  { key: "segments.motion.feedback", namespace: "motion", label: "Feedback motion", description: "Micro-feedback animation.", recording_level_key: "segments", sort_order: 420 },

  // pattern
  { key: "segments.pattern.icon_only", namespace: "pattern", label: "Icon-only", description: "Control without visible text.", recording_level_key: "segments", sort_order: 510 },
  { key: "composites.pattern.item_chrome", namespace: "pattern", label: "Item chrome", description: "Shared menu/select item padding.", recording_level_key: "composites", sort_order: 520 },

  // scope
  { key: "templates.scope.theme", namespace: "scope", label: "Theme scope", description: "Theme envelope.", recording_level_key: "templates", sort_order: 610 },
  { key: "templates.scope.page", namespace: "scope", label: "Page scope", description: "Full page / template frame.", recording_level_key: "templates", sort_order: 620 },
];

/** Index section → kind facet (for inferred unit facets). */
export const SECTION_KIND = {
  Actions: "segments.kind.control",
  Forms: "composites.kind.form",
  Overlays: "components.kind.overlay",
  Feedback: "components.kind.feedback",
  Data: "components.kind.data",
  Navigation: "structures.kind.nav",
  Content: "composites.kind.content",
  Layout: "templates.kind.chrome",
  Commerce: "composites.kind.content",
  People: "composites.kind.content",
  Media: "composites.kind.content",
};

/**
 * Rule → facets. requirement: required | optional.
 * @type {Array<[string, string, 'required'|'optional']>}
 */
export const RULE_FACETS = [
  // Foundations
  ["rig.foundations.inside_tighter", "composites", "required"],
  ["rig.foundations.padding_gte_gap", "composites", "required"],
  ["rig.foundations.rule_replaces_space", "composites", "required"],
  ["rig.foundations.one_gap_per_relationship", "composites", "required"],
  ["rig.foundations.numbers_line_up", "components.kind.data", "required"],
  ["rig.foundations.one_left_edge", "composites", "required"],
  ["rig.foundations.no_odd_spacing_steps", "components", "required"],
  ["rig.foundations.spacing_tokens_only", "components", "required"],
  ["rig.foundations.page_frame", "templates", "required"],
  ["rig.foundations.page_frame", "templates.scope.page", "optional"],
  ["rig.foundations.density_scales_together", "settings", "required"],
  ["rig.foundations.container_tiers", "templates", "required"],

  // Expression
  ["rig.expression.body_readable", "structures.surface.reading", "required"],
  ["rig.expression.ui_type_floor", "settings", "required"],
  ["rig.expression.measure", "structures.surface.reading", "required"],
  ["rig.expression.text_spacing_zoom", "templates", "required"],
  ["rig.expression.tabular_figures", "components.kind.data", "required"],
  ["rig.expression.no_raw_hex", "components", "required"],
  ["rig.expression.no_primitive_palette", "components", "required"],
  ["rig.expression.contrast_text", "settings", "required"],
  ["rig.expression.contrast_nontext", "segments.surface.interactive", "required"],
  ["rig.expression.color_by_role", "settings", "required"],
  ["rig.expression.one_accent", "templates.scope.page", "required"],
  ["rig.expression.not_color_alone", "components.kind.feedback", "required"],

  // Edges
  ["rig.edges.etched_structure", "components", "required"],
  ["rig.edges.rule_not_plus_gap", "components", "required"],
  ["rig.edges.containers_before_dividers", "structures", "required"],
  ["rig.edges.four_elevations", "settings", "required"],
  ["rig.edges.glass_for_chrome", "templates.kind.chrome", "required"],
  ["rig.edges.frost_one_lever", "templates.scope.theme", "required"],
  ["rig.edges.card_anatomy", "components", "required"],

  // Motion
  ["rig.motion.duration_band", "components.motion.enter", "required"],
  ["rig.motion.easing_roles", "components.motion.enter", "required"],
  ["rig.motion.reduced_motion", "components.motion.enter", "required"],
  ["rig.motion.no_move_under_pointer", "components.kind.overlay", "required"],
  ["rig.motion.purpose_not_decoration", "segments.motion.feedback", "optional"],
  ["rig.motion.purpose_not_decoration", "components.motion.enter", "required"],

  // Interaction
  ["rig.interaction.target_minimum", "segments.surface.interactive", "required"],
  ["rig.interaction.target_touch_goal", "segments.surface.interactive", "required"],
  ["rig.interaction.item_chrome", "composites.pattern.item_chrome", "required"],
  ["rig.interaction.focus_ring", "segments.surface.interactive", "required"],
  ["rig.interaction.focus_ring", "segments.a11y.focus", "required"],
  ["rig.interaction.keyboard_order", "segments.surface.interactive", "required"],
  ["rig.interaction.real_elements", "components", "required"],
  ["rig.interaction.compact_keeps_targets", "segments.surface.interactive", "required"],
  ["rig.interaction.form_labels", "composites.kind.form", "required"],
  ["rig.interaction.form_labels", "composites.a11y.label", "required"],
  ["rig.interaction.icon_only_name", "segments.surface.interactive", "required"],
  ["rig.interaction.icon_only_name", "segments.a11y.name", "required"],
  ["rig.interaction.icon_only_name", "segments.pattern.icon_only", "optional"],
  ["rig.interaction.feedback_states", "composites.kind.form", "required"],
  ["rig.interaction.feedback_states", "components.a11y.status", "optional"],

  // Stewardship
  ["rig.stewardship.no_private_library", "templates", "required"],
  ["rig.stewardship.fh_class_prefix", "components", "required"],
  ["rig.stewardship.no_important", "components", "required"],
  ["rig.stewardship.defined_vars", "settings", "required"],
  ["rig.stewardship.size_via_data_attr", "components", "required"],
  ["rig.stewardship.container_not_viewport", "templates", "required"],
  ["rig.stewardship.naming_role", "settings", "required"],
  ["rig.stewardship.w3c_tokens_publish", "settings", "required"],
  ["rig.stewardship.a11y_reflow", "templates.scope.page", "required"],
  ["rig.stewardship.enforcer_present", "templates", "required"],
  ["rig.stewardship.keyboard_apg", "segments.surface.interactive", "required"],
  ["rig.stewardship.landmarks_headings", "templates.a11y.landmark", "required"],
  ["rig.stewardship.landmarks_headings", "templates.scope.page", "required"],
  ["rig.stewardship.status_live_regions", "components.a11y.status", "required"],
  ["rig.stewardship.pointer_cancellation", "segments.a11y.pointer", "required"],
  ["rig.stewardship.bypass_blocks", "templates.a11y.bypass", "required"],
  ["rig.stewardship.bypass_blocks", "templates.scope.page", "required"],
  ["rig.stewardship.bidirectional_layout", "settings.a11y.bidi", "required"],
];

/**
 * Layer default rule keys — every unit at this Firehorse level gets these
 * without needing facet match (still subject to unsubscribe / override).
 */
export const LAYER_DEFAULT_RULES = {
  settings: [
    "rig.expression.ui_type_floor",
    "rig.expression.contrast_text",
    "rig.expression.color_by_role",
    "rig.foundations.density_scales_together",
    "rig.stewardship.defined_vars",
    "rig.stewardship.naming_role",
    "rig.stewardship.w3c_tokens_publish",
    "rig.stewardship.bidirectional_layout",
  ],
  segments: [
    "rig.interaction.target_minimum",
    "rig.interaction.focus_ring",
    "rig.interaction.icon_only_name",
  ],
  composites: [
    "rig.foundations.inside_tighter",
    "rig.foundations.one_gap_per_relationship",
    "rig.foundations.one_left_edge",
    "rig.interaction.item_chrome",
  ],
  components: [
    "rig.foundations.no_odd_spacing_steps",
    "rig.foundations.spacing_tokens_only",
    "rig.expression.no_raw_hex",
    "rig.expression.no_primitive_palette",
    "rig.interaction.target_minimum",
    "rig.interaction.focus_ring",
    "rig.stewardship.fh_class_prefix",
    "rig.stewardship.no_important",
    "rig.stewardship.size_via_data_attr",
  ],
  structures: [
    "rig.edges.containers_before_dividers",
    "rig.expression.measure",
  ],
  templates: [
    "rig.foundations.page_frame",
    "rig.foundations.container_tiers",
    "rig.stewardship.container_not_viewport",
    "rig.stewardship.a11y_reflow",
    "rig.stewardship.landmarks_headings",
    "rig.stewardship.bypass_blocks",
    "rig.stewardship.no_private_library",
    "rig.stewardship.enforcer_present",
  ],
};

/** Facets auto-applied to every unit at a level (before inferred/manual). */
export const LAYER_DEFAULT_FACETS = {
  settings: ["settings"],
  segments: ["segments", "segments.surface.interactive"],
  composites: ["composites"],
  components: ["components", "segments.surface.interactive"],
  structures: ["structures"],
  templates: ["templates", "templates.scope.page", "templates.a11y.landmark", "templates.a11y.bypass"],
};

export function ruleFacetRows() {
  return RULE_FACETS.map(([rule_key, facet_key, requirement], i) => ({
    rule_key,
    facet_key,
    requirement,
    sort_order: i + 1,
    match: "all",
  }));
}

/**
 * Whether a rule's facet rows reach a unit (D1, migration 548): every required row with match all is worn and, when
 * the rule has required rows with match any, at least one of them is. Optional rows never gate. Returns the facets
 * that brought it, or null when the rule has no required row or the unit misses it.
 * @param {Array<{ facet_key: string, requirement?: string, match?: string }>} rows
 * @param {(facet: string) => boolean} has
 * @returns {string[] | null}
 */
export function ruleFacetMatch(rows, has) {
  const req = rows.filter((r) => r.requirement !== "optional");
  if (req.length === 0) return null;
  const all = req.filter((r) => r.match !== "any").map((r) => r.facet_key);
  const any = req.filter((r) => r.match === "any").map((r) => r.facet_key);
  if (!all.every(has)) return null;
  const anyHits = any.filter(has);
  if (any.length && anyHits.length === 0) return null;
  return [...all, ...anyHits];
}

/**
 * Offline resolve (same policy as DB resolver).
 * @param {{ rules: any[], overrides?: any[] }} exp
 * A unit presenting a semantic type (a component's semantic_type_key, or a semantic type itself) wears that type's
 * value facets too, so a rule whose required facets are value facets covers every unit that presents the value.
 * @param {{ unitLevelKey: string, unitId: string, facets: string[], semanticType?: string | null, subscriptions?: { action: string, rule_key: string }[] }} unit
 */
export function resolveEffectiveRigOffline(exp, unit) {
  const typeKey = unit.unitLevelKey === SEMANTIC_TYPE_UNIT ? unit.unitId : unit.semanticType;
  const facetSet = new Set([
    ...(LAYER_DEFAULT_FACETS[unit.unitLevelKey] ?? []),
    ...(unit.facets ?? []),
    ...valueFacetsOf(exp, typeKey),
  ]);
  const byKey = new Map((exp.rules ?? []).map((r) => [r.key, r]));
  const rf = exp.rule_facets?.length ? exp.rule_facets : ruleFacetRows();
  const rowsByRule = new Map();
  const optionalByRule = new Map();
  for (const row of rf) {
    rowsByRule.set(row.rule_key, [...(rowsByRule.get(row.rule_key) ?? []), row]);
    if (row.requirement !== "optional") continue;
    optionalByRule.set(row.rule_key, [...(optionalByRule.get(row.rule_key) ?? []), row.facet_key]);
  }

  /** @type {Map<string, { rule: any, reasons: string[], optional_hits: string[] }>} */
  const attached = new Map();

  const add = (key, reason) => {
    const rule = byKey.get(key);
    if (!rule || rule.status === "retired") return;
    const cur = attached.get(key) ?? { rule, reasons: [], optional_hits: [] };
    if (!cur.reasons.includes(reason)) cur.reasons.push(reason);
    attached.set(key, cur);
  };

  const layerDefaults = exp.layer_default_rules ?? LAYER_DEFAULT_RULES;
  for (const key of layerDefaults[unit.unitLevelKey] ?? []) {
    add(key, "layer_default");
  }

  for (const rule of exp.rules ?? []) {
    if (rule.status !== "active") continue;
    if (!ruleFacetMatch(rowsByRule.get(rule.key) ?? [], (f) => facetSet.has(f))) continue;
    add(rule.key, "facet_match");
    const opt = optionalByRule.get(rule.key) ?? [];
    const hits = opt.filter((f) => facetSet.has(f));
    if (hits.length) {
      const cur = attached.get(rule.key);
      if (cur) cur.optional_hits = hits;
    }
  }

  for (const s of unit.subscriptions ?? []) {
    if (s.action === "subscribe") add(s.rule_key, "subscribe");
    if (s.action === "unsubscribe") attached.delete(s.rule_key);
  }

  for (const o of exp.overrides ?? []) {
    if (o.unit_level_key === unit.unitLevelKey && o.unit_id === unit.unitId && o.status === "active") {
      if (o.base_rule_key) {
        const base = attached.get(o.base_rule_key);
        if (base) {
          attached.set(o.base_rule_key, {
            rule: {
              ...base.rule,
              key: o.override_key,
              ensures: o.ensures,
              human_body: o.human_body,
              agent_body: o.agent_body,
              check: o.check ?? o.check_spec,
              source: "override",
            },
            reasons: [...base.reasons, "override"],
            optional_hits: base.optional_hits,
          });
        }
      }
    }
  }

  return {
    unit,
    semantic_type: typeKey ?? null,
    facets: [...facetSet].sort(),
    rules: [...attached.values()].sort((a, b) =>
      String(a.rule.rubric_id).localeCompare(String(b.rule.rubric_id), undefined, { numeric: true }),
    ),
  };
}
