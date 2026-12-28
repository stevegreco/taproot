---
id: pattern.approval
type: pattern
title: Approval
summary: Ask a person to approve or reject one proposed action, such as one AI suggests, after showing what it affects.
tags:
  - ai
  - approval
  - approve
  - reject
  - review
  - confirm
  - human-in-the-loop
links:
  related:
    - component.button
    - component.alert
    - component.dialog
    - pattern.ai-label
rules:
  - id: one-action
    level: must
    topic: content
    statement: An approval covers one proposed action. Several proposed actions each get their own.
  - id: name-the-action
    level: must
    topic: content
    statement: >-
      The exact action a person approves is named in the approve button or right beside it, with its
      object and any amount.
    examples:
      do:
        - Approve $48.00 refund
      avoid:
        - OK
        - Continue
    references:
      - component.button#label-describes-result
  - id: show-what-it-affects
    level: must
    topic: content
    statement: >-
      Before the buttons, say who and what the action affects, and whether it can be undone.
  - id: approve-and-reject
    level: must
    topic: behavior
    statement: Approve and Reject are both Buttons, shown together and both available.
    references:
      - pattern.action-hierarchy#assign-emphasis
  - id: no-default-approval
    level: must
    topic: behavior
    statement: >-
      Only a person activating Approve approves the action. A timeout, a preselected choice, or
      leaving the view never does, and focus does not start on Approve.
  - id: approve-what-was-shown
    level: must
    topic: behavior
    statement: An approval covers only the action as it was shown. If the action changes, ask again.
  - id: announce-result
    level: must
    topic: accessibility
    statement: >-
      The result is announced. If the buttons go away, focus moves to a sensible place nearby
      rather than being lost.
    references:
      - component.alert#announce-on-request
  - id: result-stays
    level: must
    topic: content
    statement: >-
      The result says in words what was approved or rejected, and stays visible where the buttons
      were. It does not disappear on its own.
    examples:
      do:
        - "Refund approved: $48.00 will go to the card ending 4821."
      avoid:
        - A message that fades after five seconds
---

An approval puts a person between a proposed action and its effect. The person can only decide well
if they know what will happen, so the action and its effects come before the buttons.

## Choose the emphasis

Approve is usually `primary` and Reject `secondary`. When the action is destructive or hard to
reverse, make Approve `destructive` instead.

## In the page or in a dialog

Keep the approval in the page when the person needs the content around it to decide, such as a
summary and its sources. Use a Dialog when nothing else can continue until they decide. Closing
the Dialog is neither an approval nor a rejection, so the action stays proposed.

## Show the result

Replace the buttons with an Alert that announces politely. Say only what has happened: an action that
is approved but still running is "approved," not "done." If the action then fails, say so in the
same place.
