import { html } from "lit";

export default {
  title: "Components/Meter",
  component: "ds-meter",
  argTypes: {
    label: { control: "text", description: "Visible text that names what is measured. Required." },
    valueText: { control: "text", description: "Visible text that states the amount. Required." },
    value: { control: "number" },
    min: { control: "number" },
    max: { control: "number" },
  },
  args: {
    label: "Acceptance tests",
    valueText: "23 of 30 passed",
    value: 23,
    min: 0,
    max: 30,
  },
  render: (args) =>
    html`<ds-meter
      label=${args.label}
      value-text=${args.valueText}
      value=${args.value}
      min=${args.min}
      max=${args.max}
      >${args.label}: ${args.valueText}</ds-meter
    >`,
};

export const Default = {};

export const Empty = { args: { valueText: "0 of 30 passed", value: 0 } };

export const Full = { args: { valueText: "30 of 30 passed", value: 30 } };

export const Storage = {
  args: { label: "Storage", valueText: "4.2 GB of 5 GB", value: 4.2, max: 5 },
};

export const BesideProgressBar = {
  parameters: { controls: { disable: true } },
  render: () => html`
    <div style="display: grid; gap: var(--ds-primitives-space-4)">
      <ds-meter label="Storage" value-text="4.2 GB of 5 GB" value="4.2" max="5">
        Storage: 4.2 GB of 5 GB
      </ds-meter>
      <ds-progress-bar label="Uploading report.pdf" value="40"></ds-progress-bar>
    </div>
  `,
};

export const RightToLeft = {
  parameters: { controls: { disable: true } },
  render: () => html`<div dir="rtl">
    <ds-meter label="مساحة التخزين" value-text="٤ من ٥ غيغابايت" value="4" max="5">
      مساحة التخزين: ٤ من ٥ غيغابايت
    </ds-meter>
  </div>`,
};
