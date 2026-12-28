---
id: pattern.ai-label
type: pattern
title: AI-generated label
summary: Label text that AI wrote with "Written by AI", so a person can tell it from text written by people.
tags:
  - ai
  - generated
  - label
  - disclosure
  - summary
links:
  related:
    - component.badge
    - pattern.citation
    - pattern.approval
rules:
  - id: label-ai-text
    level: must
    topic: content
    statement: >-
      Text that AI wrote never appears without a label that says so in words. An icon or a color is
      not enough.
    examples:
      do:
        - Written by AI
      avoid:
        - A sparkle icon alone
        - Smart summary
    references:
      - guideline.accessibility#not-color-alone
  - id: label-before-text
    level: must
    topic: accessibility
    statement: The label comes before the text it covers in reading order, so it is read first.
  - id: label-stays-visible
    level: must
    topic: behavior
    statement: >-
      The label is visible for as long as the text is. It is not in a tooltip, and it cannot be
      dismissed.
  - id: show-what-is-covered
    level: must
    topic: content
    statement: >-
      A heading or a boundary shows which text the label covers. Text written by people, including
      quoted sources, stays outside it.
  - id: use-info-badge
    level: should
    topic: content
    statement: Use a Badge in the info tone, with the same words everywhere in the product.
    references:
      - component.badge#parameters.variant.info
---

People weigh AI text differently from text that a colleague wrote or a document says. The label lets
them do that before they read it.

## Place the label

Put the label beside the heading of the AI text, or directly above the text when it has no heading.
One label covers one region. When a view has several regions of AI text, label each one, because a
person can arrive at any of them first.

## What the label does not say

The label says who wrote the text, not whether it is right. Use a citation (`pattern.citation`) to
show what supports a claim, and an approval (`pattern.approval`) before AI acts on something.
