# ADR-002: Errors appear only after the form is submitted

Date: 2026-12-01
Status: proposed

## Context

Every form in this product has to answer the same question: when does an error
appear? Without one answer, each component and each screen would pick its own
moment, and a keyboard or screen reader user would meet a different behaviour
on every step.

The forces:

- **What WCAG requires.** WCAG 2.2 SC 3.3.1 (Error Identification) requires an
  error to be identified and described to the user in text. It does not say
  when an error must be detected. The timing is therefore a design choice, not
  a legal or accessibility rule.
- **Established public-sector practice.** Public-sector design systems such as
  GOV.UK, ONS and Ministry of Justice validate on submit, show a summary at the
  top that takes focus, and show a message next to each field in error.
- **Our own fields.** A sort code is only valid once all six digits are in.
  Checking while the user types would report "Sort code must be 6 digits" after
  the first digit, which flags a value that is merely unfinished.
- **The components already planned.** ErrorSummary (#8) is built around this
  flow, and Field shows the error it is given without deciding when.

## Decision

Errors appear only after the form is submitted: an error summary at the top
takes focus, and each field in error also shows its own message.

Required and chosen, kept apart:

- Required (WCAG 3.3.1): the error is identified in text.
- Chosen: the moment (after submit only), the summary that takes focus, and
  the repeated message at each field.

## Options considered

| Option | Benefit | Cost | Verdict |
|---|---|---|---|
| Validate on submit, summary takes focus, message at each field | One moment to learn; partial values are never flagged; the summary gives an overview and moves focus to it | Mistakes surface only at the end of the form | chosen |
| Validate when the user leaves a field (on blur) | Earlier feedback | Errors appear and move the layout while the user is still working through the form, and the patterns this project follows advise against it | rejected because it disrupts the form mid-task |
| Validate as the user types | Instant feedback | Flags partial values, such as the first digit of a sort code, as errors | rejected because it reports unfinished input as wrong |
| Browser validation (`required`, `pattern`) | No code to write | The message style, placement and wording cannot be made consistent with the summary and field messages | rejected because it cannot match the summary and field messages |
| Field messages only, no summary | Simpler, one less component | No overview, and focus stays where it was, so keyboard and screen reader users may not notice that anything went wrong | rejected because errors can go unnoticed |

## Consequences

- Easier: one rule for every form. Field, MoneyInput and later controls never
  decide when to show an error, and the field error needs no live region,
  because the summary takes focus.
- Harder: people find out about a mistake only after filling in the whole form,
  which means more rework on a long form. Hints that show the expected format
  reduce this.
- Harder: the summary and the field must show identical text, so both must read
  from one source of messages.
- Harder: the whole approach depends on focus really moving to the summary. If
  it does not, keyboard and screen reader users may miss the errors, so the
  focus logic in ErrorSummary (#8) and Flow A must be tested.
- Follow-up needed: some guidance allows instant validation for fields that are
  hard to complete. Revisit after the January usability tests if people
  struggle with a specific field.

## Rule for AGENTS.md

```
- Forms MUST show errors only after submit. They MUST NOT validate on blur or on change, and MUST NOT use browser validation such as `required` or `pattern`.
```
