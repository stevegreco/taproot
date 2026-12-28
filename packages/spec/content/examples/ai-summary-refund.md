---
id: example.ai-summary.refund
type: example
title: AI summary with sources and an approval
summary: A refund request shows an AI summary with its label and citations, a claim with no source, and one action to approve or reject.
tags:
  - ai
  - summary
  - citation
  - approval
  - refund
links:
  example-of:
    - pattern.ai-label
    - pattern.citation
    - pattern.approval
  related:
    - component.badge
    - component.link
    - component.button
    - component.card
    - component.alert
assets:
  - id: light
    path: assets/ai-summary-refund-light.png
    mediaType: image/png
    width: 1280
    height: 850
    alt: Refund request page. An AI summary labeled Written by AI lists three claims, two with source IDs and one marked No source found. Below it, a proposed $48.00 refund lists its effects above the Approve $48.00 refund and Reject refund buttons, and two cards quote the sources.
  - id: dark
    path: assets/ai-summary-refund-dark.png
    mediaType: image/png
    width: 1280
    height: 850
    alt: The same page in the dark theme. An AI summary labeled Written by AI lists three claims, two with source IDs and one marked No source found. Below it, a proposed $48.00 refund lists its effects above the Approve $48.00 refund and Reject refund buttons, and two cards quote the sources.
annotations:
  - id: ai-label
    label: AI label
    description: An info Badge that says "Written by AI" follows each heading of AI text, before the text itself.
    references:
      - pattern.ai-label#label-before-text
      - pattern.ai-label#use-info-badge
  - id: source-id
    label: Citation
    description: Each source ID is an inline Link beside its claim. It leads to the quoted passage and moves focus there.
    references:
      - pattern.citation#citation-is-link
      - pattern.citation#reach-passage
  - id: missing-source
    label: Missing source
    description: The last claim has no source, so a warning Badge beside it says "No source found".
    references:
      - pattern.citation#say-source-missing
  - id: proposed-action
    label: Proposed action
    description: The heading and the Approve button both name the refund. The list before the buttons says what it affects and whether it can be undone.
    references:
      - pattern.approval#name-the-action
      - pattern.approval#show-what-it-affects
  - id: quoted-passage
    label: Quoted passage
    description: Each Card names the source ID, document, and section, quotes the source, and links back to the claim. The quotes are not AI text, so they sit outside the labeled sections.
    references:
      - pattern.citation#identify-passage
      - pattern.ai-label#show-what-is-covered
---

A support agent reviews a refund request. AI wrote the summary and proposed the refund, and the agent
decides.

![Refund request with an AI summary, a proposed refund, and quoted sources](assets/ai-summary-refund-light.png)

## What this example demonstrates

- The AI label comes before each region of AI text, and the quoted sources sit outside those regions.
- A claim with no source says so in words. The other claims lead to the passage that supports them.
- Nothing is approved until the agent activates Approve. Focus does not start there.
- The result replaces the buttons, is announced, and stays. Focus moves to the action's heading.
- The summary and the approval are regions of the page, so they are product layout with semantic
  tokens. The sources are a set of peers, so they are Cards.

## Web version

This is the page in the screenshots. It uses the published web components and tokens, after the setup
from `taproot setup --impl web`. The product sends the decision to its server where the comment says.

The list item around each Card takes focus, not the Card. `tabindex="-1"` on a custom element removes
everything inside it from the Tab order, including the link back.

```html
<main>
  <h1>Refund request, order 1042</h1>

  <section class="panel" aria-labelledby="summary">
    <div class="heading">
      <h2 id="summary">Summary</h2>
      <ds-badge variant="info">Written by AI</ds-badge>
    </div>
    <ol>
      <li id="claim-1" tabindex="-1">
        Dana Reyes was charged twice for order 1042.
        <ds-link class="citation" href="#doc-02-1">DOC-02§1</ds-link>
      </li>
      <li id="claim-2" tabindex="-1">
        The billing policy refunds a duplicate charge in full.
        <ds-link class="citation" href="#doc-05-4">DOC-05§4</ds-link>
      </li>
      <li>
        Dana has asked for a refund before.
        <ds-badge variant="warning">No source found</ds-badge>
      </li>
    </ol>
  </section>

  <section class="panel" aria-labelledby="proposal">
    <div class="heading">
      <h2 id="proposal" tabindex="-1">Refund $48.00 to Dana Reyes</h2>
      <ds-badge variant="info">Written by AI</ds-badge>
    </div>
    <ul>
      <li>Sends $48.00 to the card ending 4821.</li>
      <li>Marks order 1042 as refunded and emails Dana.</li>
      <li>Can be canceled until the bank accepts it, usually within a day.</li>
    </ul>
    <div class="actions" id="decision">
      <ds-button id="approve">Approve $48.00 refund</ds-button>
      <ds-button id="reject" variant="secondary">Reject refund</ds-button>
    </div>
    <ds-alert id="approved" variant="success" label="Refund approved" announce="polite" hidden>
      $48.00 will go to the card ending 4821.
    </ds-alert>
    <ds-alert id="rejected" variant="info" label="Refund rejected" announce="polite" hidden>
      No money was sent, and order 1042 has not changed.
    </ds-alert>
  </section>

  <section aria-labelledby="sources">
    <h2 id="sources">Sources</h2>
    <ul class="sources">
      <li id="doc-02-1" tabindex="-1">
        <ds-card label="DOC-02§1: Payment log, section 1, Order 1042">
          <blockquote>
            “March 3, 09:14: $48.00 captured, card ending 4821. March 3, 09:15: $48.00 captured,
            card ending 4821.”
          </blockquote>
          <ds-link slot="actions" variant="standalone" href="#claim-1">Back to claim 1</ds-link>
        </ds-card>
      </li>
      <li id="doc-05-4" tabindex="-1">
        <ds-card label="DOC-05§4: Billing policy, section 4, Duplicate charges">
          <blockquote>
            “If a customer is charged more than once for the same order, refund each extra charge in
            full to the card that was charged.”
          </blockquote>
          <ds-link slot="actions" variant="standalone" href="#claim-2">Back to claim 2</ds-link>
        </ds-card>
      </li>
    </ul>
  </section>
</main>
```

```css
main {
  display: grid;
  gap: var(--ds-primitives-space-8);
  max-inline-size: 60rem;
  margin-inline: auto;
  padding: var(--ds-primitives-space-8) var(--ds-primitives-space-4);
}

h1,
h2,
ol,
ul,
blockquote {
  margin: 0;
}

.panel {
  display: grid;
  gap: var(--ds-primitives-space-4);
  padding: var(--ds-primitives-space-6);
  border: var(--ds-semantic-border-width) solid var(--ds-semantic-color-border-subtle);
  border-radius: var(--ds-semantic-radius-surface);
  background: var(--ds-semantic-color-background-surface);
}

.panel :is(ol, ul) {
  display: grid;
  gap: var(--ds-primitives-space-2);
  padding-inline-start: var(--ds-primitives-space-5);
}

.heading,
.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--ds-primitives-space-3);
}

.actions[hidden] {
  display: none;
}

.citation {
  white-space: nowrap;
}

.sources {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
  gap: var(--ds-primitives-space-4);
  margin-block-start: var(--ds-primitives-space-4);
  padding: 0;
  list-style: none;
}

.sources li {
  display: grid;
  border-radius: var(--ds-semantic-radius-surface);
}

/* Shows where a citation, a link back, or a decision moved focus. */
[tabindex="-1"]:focus {
  outline: var(--ds-semantic-focus-width) solid var(--ds-semantic-color-border-focus);
  outline-offset: var(--ds-semantic-focus-offset);
}
```

```js
const decision = document.querySelector("#decision");

for (const [button, result] of [
  ["#approve", "#approved"],
  ["#reject", "#rejected"],
]) {
  document.querySelector(button).addEventListener("click", () => {
    // Send the decision, then show the result once the server has recorded it.
    decision.hidden = true;
    document.querySelector(result).hidden = false;
    document.querySelector("#proposal").focus();
  });
}
```
