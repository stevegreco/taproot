/** The host checks for <ds-field-row>. test/host-checks.test.js reads every file here. */
export default {
  id: "field-row",
  tagName: "ds-field-row",
  className: "DsFieldRow",
  defineExport: "defineFieldRow",
  events: [],
  focusPart: null,
  // The fields are supplied, so the row renders no part for them.
  parts: ["row", "actions"],
  requiresDefaultSlot: true,
  disabledAttribute: null,
  fieldsetDisables: false,
  hasFormProperty: false,
  activationKeys: [],
  fixture: {},
  textAttributes: {},
  enums: [],
  properties: {},
};
