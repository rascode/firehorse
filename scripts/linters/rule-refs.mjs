/**
 * Hierarchy: l(int)er check → RIG rule → official standard (reference.entries).
 * cite_role: primary (the SC / page we hang the rule on) | supporting (adjacent reading).
 */
export const RULE_REFS = [
  // Foundations
  ["rig.foundations.inside_tighter", "nngroup-gestalt-proximity", "primary"],
  ["rig.foundations.inside_tighter", "ant-proximity", "supporting"],
  ["rig.foundations.padding_gte_gap", "spectrum-spacing", "primary"],
  ["rig.foundations.rule_replaces_space", "nngroup-common-region", "primary"],
  ["rig.foundations.one_gap_per_relationship", "css-box-alignment-3", "primary"],
  ["rig.foundations.one_gap_per_relationship", "every-layout", "supporting"],
  ["rig.foundations.numbers_line_up", "ant-proximity", "supporting"],
  ["rig.foundations.one_left_edge", "apple-hig-layout", "primary"],
  ["rig.foundations.no_odd_spacing_steps", "carbon-spacing", "primary"],
  ["rig.foundations.no_odd_spacing_steps", "material-layout-spacing", "supporting"],
  ["rig.foundations.spacing_tokens_only", "carbon-spacing", "primary"],
  ["rig.foundations.page_frame", "apple-hig-layout", "primary"],
  ["rig.foundations.density_scales_together", "slds-density-settings", "primary"],
  ["rig.foundations.container_tiers", "utopia", "supporting"],

  // Expression
  ["rig.expression.body_readable", "apple-hig-typography", "primary"],
  ["rig.expression.body_readable", "govuk-type-scale", "supporting"],
  ["rig.expression.ui_type_floor", "apple-hig-typography", "primary"],
  ["rig.expression.measure", "bringhurst-elements", "primary"],
  ["rig.expression.measure", "butterick-practical-typography", "supporting"],
  ["rig.expression.text_spacing_zoom", "wcag-text-spacing", "primary"],
  ["rig.expression.tabular_figures", "butterick-practical-typography", "supporting"],
  ["rig.expression.no_raw_hex", "material-color-roles", "primary"],
  ["rig.expression.no_primitive_palette", "apple-hig-color", "primary"],
  ["rig.expression.contrast_text", "wcag-contrast-minimum", "primary"],
  ["rig.expression.contrast_nontext", "wcag-non-text-contrast", "primary"],
  ["rig.expression.color_by_role", "material-color-roles", "primary"],
  ["rig.expression.color_by_role", "apple-hig-color", "supporting"],
  ["rig.expression.one_accent", "apple-hig-color", "primary"],
  ["rig.expression.not_color_alone", "wcag-contrast-minimum", "supporting"],
  ["rig.expression.not_color_alone", "apple-hig-color", "primary"],

  // Edges
  ["rig.edges.etched_structure", "nngroup-common-region", "primary"],
  ["rig.edges.rule_not_plus_gap", "fluent-layout", "supporting"],
  ["rig.edges.containers_before_dividers", "nngroup-common-region", "primary"],
  ["rig.edges.four_elevations", "material-elevation", "primary"],
  ["rig.edges.four_elevations", "fluent-elevation", "supporting"],
  ["rig.edges.glass_for_chrome", "apple-hig-materials", "primary"],
  ["rig.edges.frost_one_lever", "apple-hig-materials", "primary"],
  ["rig.edges.card_anatomy", "fluent-layout", "supporting"],

  // Motion
  ["rig.motion.duration_band", "material-motion-easing-duration", "primary"],
  ["rig.motion.duration_band", "carbon-motion", "supporting"],
  ["rig.motion.easing_roles", "material-motion-easing-duration", "primary"],
  ["rig.motion.reduced_motion", "wcag-technique-c39-reduced-motion", "primary"],
  ["rig.motion.reduced_motion", "apple-hig-motion", "supporting"],
  ["rig.motion.no_move_under_pointer", "apple-hig-motion", "primary"],
  ["rig.motion.purpose_not_decoration", "apple-hig-motion", "primary"],

  // Interaction
  ["rig.interaction.target_minimum", "wcag-target-size-minimum", "primary"],
  ["rig.interaction.target_touch_goal", "wcag-target-size-enhanced", "primary"],
  ["rig.interaction.target_touch_goal", "apple-hig-buttons", "supporting"],
  ["rig.interaction.item_chrome", "apg-listbox", "supporting"],
  ["rig.interaction.item_chrome", "apple-hig-menus", "primary"],
  ["rig.interaction.focus_ring", "wcag-focus-appearance", "primary"],
  ["rig.interaction.keyboard_order", "wcag-22", "supporting"],
  ["rig.interaction.real_elements", "apg-disclosure", "supporting"],
  ["rig.interaction.compact_keeps_targets", "wcag-target-size-minimum", "primary"],
  ["rig.interaction.form_labels", "wcag-labels-instructions", "primary"],
  ["rig.interaction.form_labels", "wai-tutorial-forms", "supporting"],
  ["rig.interaction.icon_only_name", "wcag-name-role-value", "primary"],
  ["rig.interaction.icon_only_name", "apple-hig-buttons", "supporting"],
  ["rig.interaction.feedback_states", "wcag-error-identification", "primary"],
  ["rig.interaction.feedback_states", "wcag-status-messages", "supporting"],

  // Stewardship
  ["rig.stewardship.no_private_library", "apple-hig-design-principles", "supporting"],
  ["rig.stewardship.no_important", "css-box-alignment-3", "supporting"],
  ["rig.stewardship.defined_vars", "material-design-tokens", "supporting"],
  ["rig.stewardship.size_via_data_attr", "material-design-tokens", "supporting"],
  ["rig.stewardship.container_not_viewport", "utopia", "supporting"],
  ["rig.stewardship.enforcer_present", "wcag-22", "supporting"],
  ["rig.stewardship.fh_class_prefix", "material-design-tokens", "supporting"],
  ["rig.stewardship.naming_role", "material-design-tokens", "primary"],
  ["rig.stewardship.naming_role", "apple-hig-color", "supporting"],
  ["rig.stewardship.w3c_tokens_publish", "material-design-tokens", "primary"],
  ["rig.stewardship.a11y_reflow", "wcag-reflow", "primary"],
  ["rig.stewardship.keyboard_apg", "apg-menubar", "primary"],
  ["rig.stewardship.keyboard_apg", "apg-dialog-modal", "supporting"],
  ["rig.stewardship.landmarks_headings", "wcag-info-relationships", "primary"],
  ["rig.stewardship.landmarks_headings", "wcag-headings-labels", "supporting"],
  ["rig.stewardship.landmarks_headings", "wai-aria-landmarks", "supporting"],
  ["rig.stewardship.status_live_regions", "wcag-status-messages", "primary"],
  ["rig.stewardship.pointer_cancellation", "wcag-pointer-cancellation", "primary"],
  ["rig.stewardship.bypass_blocks", "wcag-bypass-blocks", "primary"],
  ["rig.stewardship.bidirectional_layout", "wcag-meaningful-sequence", "primary"],
  ["rig.stewardship.bidirectional_layout", "css-logical-1", "supporting"],
];

/** Normalize to { rule_key, reference_key, cite_role, sort_order } */
export function ruleRefRows() {
  const out = [];
  let i = 0;
  for (const [rule_key, reference_key, cite_role] of RULE_REFS) {
    out.push({
      rule_key,
      reference_key,
      cite_role: cite_role === "supporting" ? "supporting" : "primary",
      sort_order: ++i,
      note: "",
    });
  }
  return out;
}
