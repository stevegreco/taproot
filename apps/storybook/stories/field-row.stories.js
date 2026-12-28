import { html } from "lit";

const release = html`<ds-select label="Release" name="release">
  <option>R26.10</option>
  <option>R26.09</option>
</ds-select>`;
const status = html`<ds-select label="Status" name="status">
  <option value="">All statuses</option>
  <option value="open">Open</option>
</ds-select>`;
const apply = html`<ds-button slot="actions" type="submit" variant="secondary">Apply</ds-button>`;

export default {
  title: "Components/Field row",
  component: "ds-field-row",
  argTypes: {
    hint: { control: "text" },
    error: { control: "text" },
  },
  args: { hint: "ID, title, or text", error: "" },
  render: ({ hint, error }) => html`
    <form aria-label="Filter requirements" @submit=${(event) => event.preventDefault()}>
      <ds-field-row>
        ${release} ${status}
        <ds-text-field
          label="Search"
          name="query"
          type="search"
          hint=${hint}
          error=${error}
        ></ds-text-field>
        ${apply}
      </ds-field-row>
    </form>
  `,
};

export const Default = {};

export const WithHintAndError = { args: { error: "Enter at least 3 characters" } };

export const WrappedLabel = {
  parameters: { controls: { disable: true } },
  render: () => html`
    <ds-field-row style="max-inline-size: 640px">
      ${release}
      <ds-select label="Status of the linked tests and defects">
        <option>All statuses</option>
      </ds-select>
      ${apply}
    </ds-field-row>
  `,
};

export const Narrow = {
  parameters: { controls: { disable: true } },
  render: () => html`
    <ds-field-row style="max-inline-size: 280px">
      ${release} ${status}
      <ds-text-field label="Search" type="search" hint="ID, title, or text"></ds-text-field>
      ${apply}
    </ds-field-row>
  `,
};

export const FieldsOnly = {
  parameters: { controls: { disable: true } },
  render: () => html`
    <ds-field-row style="max-inline-size: 480px">
      <ds-text-field label="City" autocomplete="address-level2"></ds-text-field>
      <ds-text-field label="Postal code" autocomplete="postal-code"></ds-text-field>
    </ds-field-row>
  `,
};

export const Small = {
  parameters: { controls: { disable: true } },
  render: () => html`
    <ds-field-row>
      <ds-select size="small" label="Release"><option>R26.10</option></ds-select>
      <ds-select size="small" label="Status"><option>All statuses</option></ds-select>
      <ds-text-field size="small" label="Search" type="search"></ds-text-field>
      <ds-button slot="actions" size="small" variant="secondary">Apply</ds-button>
    </ds-field-row>
  `,
};
