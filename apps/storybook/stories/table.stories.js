import { html } from "lit";

const requirements = [
  [
    "REQ-101",
    "Password reset email arrives within a minute",
    "success",
    "Verified",
    "Ada Lovelace",
    "1,128",
  ],
  ["REQ-102", "Export keeps the current filters", "danger", "Failed", "Grace Hopper", "36"],
  [
    "REQ-103",
    "Session ends after 30 minutes without activity",
    "warning",
    "Blocked",
    "Alan Turing",
    "212",
  ],
  ["REQ-104", "Audit log records every approval", "default", "Not run", "Katherine Johnson", "0"],
];

const table = ({ narrowLayout = "scroll", stackWidth = 40, hideCaption = false } = {}) => html`
  <ds-table narrow-layout=${narrowLayout} stack-width=${stackWidth}>
    <table>
      <caption ?data-visually-hidden=${hideCaption}>
        Requirements in release R26.10
      </caption>
      <thead>
        <tr>
          <th>Requirement</th>
          <th>Title</th>
          <th>Status</th>
          <th>Owner</th>
          <th data-numeric>Tests</th>
        </tr>
      </thead>
      <tbody>
        ${requirements.map(
          ([id, title, variant, status, owner, tests]) => html`
            <tr>
              <th scope="row"><ds-link href="#${id}">${id}</ds-link></th>
              <td>${title}</td>
              <td><ds-badge variant=${variant}>${status}</ds-badge></td>
              <td>${owner}</td>
              <td>${tests}</td>
            </tr>
          `,
        )}
      </tbody>
    </table>
  </ds-table>
`;

export default {
  title: "Components/Table",
  component: "ds-table",
  argTypes: {
    narrowLayout: { control: "inline-radio", options: ["scroll", "stack"] },
    stackWidth: { control: "number" },
    hideCaption: { control: "boolean" },
  },
  args: { narrowLayout: "scroll", stackWidth: 40, hideCaption: false },
  render: table,
};

export const Default = {};

export const NarrowScroll = {
  render: (args) => html`<div style="max-inline-size: 343px">${table(args)}</div>`,
};

export const NarrowStack = {
  args: { narrowLayout: "stack" },
  render: (args) => html`<div style="max-inline-size: 343px">${table(args)}</div>`,
};

/** Seven short columns fit a card that they would scroll in at the usual minimum width. */
export const ShortColumns = {
  parameters: { controls: { disable: true } },
  render: () => html`
    <div style="max-inline-size: 787px">
      <ds-table>
        <table>
          <caption>
            Trace links in release R26.10
          </caption>
          <thead>
            <tr>
              ${["Need", "Requirement", "Risk", "Design", "Build", "Test", "Defect"].map(
                (label) => html`<th data-short>${label}</th>`,
              )}
            </tr>
          </thead>
          <tbody>
            ${[101, 102, 103].map(
              (id) => html`
                <tr>
                  ${["N", "REQ", "RSK", "DSN", "BLD", "TST", "DEF"].map(
                    (prefix) => html`<td>${prefix}-${id}</td>`,
                  )}
                </tr>
              `,
            )}
          </tbody>
        </table>
      </ds-table>
    </div>
  `,
};

/** Stacks in a space where the default stacking width would keep the columns. */
export const StackSooner = {
  parameters: { controls: { disable: true } },
  render: () => html`
    <div style="max-inline-size: 787px">${table({ narrowLayout: "stack", stackWidth: 56 })}</div>
  `,
};

export const HiddenCaption = {
  args: { hideCaption: true },
  render: (args) => html`
    <h2>Requirements in release R26.10</h2>
    ${table(args)}
  `,
};

export const TextOnly = {
  parameters: { controls: { disable: true } },
  render: () => html`
    <ds-table>
      <table>
        <caption>
          Approvers
        </caption>
        <thead>
          <tr>
            <th>Name</th>
            <th>Role</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Ada Lovelace</td>
            <td>Quality</td>
          </tr>
          <tr>
            <td>Grace Hopper</td>
            <td>Engineering</td>
          </tr>
        </tbody>
      </table>
    </ds-table>
  `,
};
