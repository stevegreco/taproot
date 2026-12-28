---
id: pattern.citation
type: pattern
title: Citation
summary: Put a short source ID beside a claim that leads to the quoted passage, and say so when a claim has no source.
tags:
  - ai
  - citation
  - source
  - reference
  - evidence
  - quote
links:
  related:
    - component.link
    - component.badge
    - component.card
    - pattern.ai-label
rules:
  - id: claim-has-source
    level: must
    topic: content
    statement: Every factual claim has its source's ID beside it, or says that it has no source.
    applicability: The view shows where its claims come from.
  - id: say-source-missing
    level: must
    topic: content
    statement: >-
      When a claim has no source, say so in words beside the claim. Do not leave the claim bare, and
      do not cite a passage that does not support it.
    examples:
      do:
        - No source found
      avoid:
        - A claim in a paler color with no other sign
    references:
      - guideline.accessibility#not-color-alone
  - id: citation-is-link
    level: must
    topic: behavior
    statement: The source ID is a Link to the quoted passage. A Badge is not a control, so it cannot be a citation.
    references:
      - pattern.action-hierarchy#choose-button-or-link
  - id: reach-passage
    level: must
    topic: accessibility
    statement: >-
      Following a citation brings the quoted passage into view and moves focus to it, even if the
      passage was collapsed.
  - id: identify-passage
    level: must
    topic: content
    statement: >-
      The passage shows the same source ID as the citation, with the name of the document and the
      section.
    examples:
      do:
        - "DOC-05§4: Billing policy, section 4, Duplicate charges"
      avoid:
        - Source 2
  - id: quote-exactly
    level: must
    topic: content
    statement: The passage is the source's own words, shown as a quotation. Mark anything left out.
  - id: return-to-claim
    level: should
    topic: behavior
    statement: The passage has a Link back to the claim that cites it.
    applicability: The claim and the passage are in the same view.
---

A citation lets a person check a claim without searching for it. It has two parts: a short source ID
beside the claim, and the passage that supports the claim.

## Write the source ID

Keep the ID short enough to sit inside a sentence, and make it stand for one passage rather than a
whole document. "DOC-05§4" names a document and a section. Use an `inline` Link, and use the same ID
everywhere the passage is cited.

## Show the passage

Place the passages in the same view when there are few of them. Otherwise, lead to the place in the
document where the passage is. Cards suit a set of passages, with the ID and document as the title.

## When a source is missing

A claim without a source is not always wrong, but the person has to know that nothing supports it.
A Badge in the `warning` tone that says "No source found" does this beside the claim.

A source can also exist but be out of reach, because it was removed or the person has no access to
it. Show its ID as text, not as a Link, and say why it cannot be opened.
