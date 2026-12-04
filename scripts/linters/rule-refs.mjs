/**
 * Hierarchy: l(int)er check → RIIG rule → official standard (reference.entries).
 * cite_role: primary (the SC / page we hang the rule on) | supporting (adjacent reading).
 */
export const RULE_REFS = [
  // Foundations
  ["riig.foundations.inside_tighter", "nngroup-gestalt-proximity", "primary"],
  ["riig.foundations.inside_tighter", "ant-proximity", "supporting"],
  ["riig.foundations.padding_gte_gap", "spectrum-spacing", "primary"],
  ["riig.foundations.rule_replaces_space", "nngroup-common-region", "primary"],
  ["riig.foundations.one_gap_per_relationship", "css-box-alignment-3", "primary"],
  ["riig.foundations.one_gap_per_relationship", "every-layout", "supporting"],
  ["riig.foundations.numbers_line_up", "ant-proximity", "supporting"],
  ["riig.foundations.one_left_edge", "apple-hig-layout", "primary"],
  ["riig.foundations.no_odd_spacing_steps", "carbon-spacing", "primary"],
  ["riig.foundations.no_odd_spacing_steps", "material-layout-spacing", "supporting"],
  ["riig.foundations.spacing_tokens_only", "carbon-spacing", "primary"],
  ["riig.foundations.page_frame", "apple-hig-layout", "primary"],
  ["riig.foundations.density_scales_together", "slds-density-settings", "primary"],
  ["riig.foundations.container_tiers", "utopia", "supporting"],

  // Expression
  ["riig.expression.body_readable", "apple-hig-typography", "primary"],
  ["riig.expression.body_readable", "govuk-type-scale", "supporting"],
  ["riig.expression.ui_type_floor", "apple-hig-typography", "primary"],
  ["riig.expression.measure", "bringhurst-elements", "primary"],
  ["riig.expression.measure", "butterick-practical-typography", "supporting"],
  ["riig.expression.text_spacing_zoom", "wcag-text-spacing", "primary"],
  ["riig.expression.tabular_figures", "butterick-practical-typography", "supporting"],
  ["riig.expression.no_raw_hex", "material-color-roles", "primary"],
  ["riig.expression.no_primitive_palette", "apple-hig-color", "primary"],
  ["riig.expression.contrast_text", "wcag-contrast-minimum", "primary"],
  ["riig.expression.contrast_nontext", "wcag-non-text-contrast", "primary"],
  ["riig.expression.color_by_role", "material-color-roles", "primary"],
  ["riig.expression.color_by_role", "apple-hig-color", "supporting"],
  ["riig.expression.one_accent", "apple-hig-color", "primary"],
  ["riig.expression.not_color_alone", "wcag-contrast-minimum", "supporting"],
  ["riig.expression.not_color_alone", "apple-hig-color", "primary"],

  // Edges
  ["riig.edges.etched_structure", "nngroup-common-region", "primary"],
  ["riig.edges.rule_not_plus_gap", "fluent-layout", "supporting"],
  ["riig.edges.containers_before_dividers", "nngroup-common-region", "primary"],
  ["riig.edges.four_elevations", "material-elevation", "primary"],
  ["riig.edges.four_elevations", "fluent-elevation", "supporting"],
  ["riig.edges.glass_for_chrome", "apple-hig-materials", "primary"],
  ["riig.edges.frost_one_lever", "apple-hig-materials", "primary"],
  ["riig.edges.card_anatomy", "fluent-layout", "supporting"],

  // Motion
  ["riig.motion.duration_band", "material-motion-easing-duration", "primary"],
  ["riig.motion.duration_band", "carbon-motion", "supporting"],
  ["riig.motion.easing_roles", "material-motion-easing-duration", "primary"],
  ["riig.motion.reduced_motion", "wcag-technique-c39-reduced-motion", "primary"],
  ["riig.motion.reduced_motion", "apple-hig-motion", "supporting"],
  ["riig.motion.no_move_under_pointer", "apple-hig-motion", "primary"],
  ["riig.motion.purpose_not_decoration", "apple-hig-motion", "primary"],

  // Interaction
  ["riig.interaction.target_minimum", "wcag-target-size-minimum", "primary"],
  ["riig.interaction.target_touch_goal", "wcag-target-size-enhanced", "primary"],
  ["riig.interaction.target_touch_goal", "apple-hig-buttons", "supporting"],
  ["riig.interaction.item_chrome", "apg-listbox", "supporting"],
  ["riig.interaction.item_chrome", "apple-hig-menus", "primary"],
  ["riig.interaction.focus_ring", "wcag-focus-appearance", "primary"],
  ["riig.interaction.keyboard_order", "wcag-22", "supporting"],
  ["riig.interaction.real_elements", "apg-disclosure", "supporting"],
  ["riig.interaction.compact_keeps_targets", "wcag-target-size-minimum", "primary"],
  ["riig.interaction.form_labels", "wcag-labels-instructions", "primary"],
  ["riig.interaction.form_labels", "wai-tutorial-forms", "supporting"],
  ["riig.interaction.icon_only_name", "wcag-name-role-value", "primary"],
  ["riig.interaction.icon_only_name", "apple-hig-buttons", "supporting"],
  ["riig.interaction.feedback_states", "wcag-error-identification", "primary"],
  ["riig.interaction.feedback_states", "wcag-status-messages", "supporting"],

  // Stewardship
  ["riig.stewardship.no_private_library", "apple-hig-design-principles", "supporting"],
  ["riig.stewardship.no_important", "css-box-alignment-3", "supporting"],
  ["riig.stewardship.defined_vars", "material-design-tokens", "supporting"],
  ["riig.stewardship.size_via_data_attr", "material-design-tokens", "supporting"],
  ["riig.stewardship.container_not_viewport", "utopia", "supporting"],
  ["riig.stewardship.enforcer_present", "wcag-22", "supporting"],
  ["riig.stewardship.fh_class_prefix", "material-design-tokens", "supporting"],
  ["riig.stewardship.naming_role", "material-design-tokens", "primary"],
  ["riig.stewardship.naming_role", "apple-hig-color", "supporting"],
  ["riig.stewardship.w3c_tokens_publish", "material-design-tokens", "primary"],
  ["riig.stewardship.a11y_reflow", "wcag-reflow", "primary"],
  ["riig.stewardship.keyboard_apg", "apg-menubar", "primary"],
  ["riig.stewardship.keyboard_apg", "apg-dialog-modal", "supporting"],
  ["riig.stewardship.landmarks_headings", "wcag-info-relationships", "primary"],
  ["riig.stewardship.landmarks_headings", "wcag-headings-labels", "supporting"],
  ["riig.stewardship.landmarks_headings", "wai-aria-landmarks", "supporting"],
  ["riig.stewardship.status_live_regions", "wcag-status-messages", "primary"],
  ["riig.stewardship.pointer_cancellation", "wcag-pointer-cancellation", "primary"],
  ["riig.stewardship.bypass_blocks", "wcag-bypass-blocks", "primary"],
  ["riig.stewardship.bidirectional_layout", "wcag-meaningful-sequence", "primary"],
  ["riig.stewardship.bidirectional_layout", "css-logical-1", "supporting"],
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
