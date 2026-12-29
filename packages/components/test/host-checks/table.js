/** The host checks for <ds-table>. test/host-checks.test.js reads every file here. */
export default {
  id: "table",
  tagName: "ds-table",
  className: "DsTable",
  defineExport: "defineTable",
  events: [],
  // The container takes focus only while it scrolls. test/table.test.js covers its focus ring.
  focusPart: null,
  // The other parts are in the supplied table.
  parts: ["container"],
  requiresDefaultSlot: true,
  disabledAttribute: null,
  fieldsetDisables: false,
  hasFormProperty: false,
  activationKeys: [],
  fixture: {},
  textAttributes: {},
  enums: [
    {
      attribute: "narrow-layout",
      property: "narrowLayout",
      values: ["scroll", "stack"],
      default: "scroll",
    },
  ],
  properties: { narrowLayout: "stack", stackWidth: 56 },
};
