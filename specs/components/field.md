# Field and TextInput

Status: implemented
Owner: addiehuang
Last updated: 2026-12-01
Related ADRs: ADR-001; ADR-002 Errors appear only after the form is submitted.

## Purpose

Lets the maker fill in, and then correct, the "Payment details" step of Flow A,
on a desktop and often by keyboard only. Field gives every control the same
label, hint and error wiring; TextInput is the plain text control inside it.
Field also wraps MoneyInput (#7) and the BankDetails fields. No payments
regulation applies here.

## Must not do

- MUST NOT validate. Field shows the `error` it is given; the form decides what
  is wrong and when.
- MUST NOT change the text: no masking, trimming, case change or formatting, on
  type or on blur. `onChange` receives exactly what was typed.
- MUST NOT decide when an error appears, and MUST NOT move focus. ErrorSummary
  (#8) owns focus.
- MUST NOT clear or change the value when an error is shown.
- MUST NOT use a placeholder as the label or the hint. The label is always
  visible text.
- MUST NOT show an error by colour alone. The error is always text.
- MUST NOT render the native `disabled`, `readonly` or `required` attribute in
  v1. Add one only when a screen needs it.
- MUST NOT render a prefix, suffix, icon, clear button or character counter in
  v1.
- MUST NOT set its own width. The input fills its container; callers constrain
  width with a wrapper. No width prop in v1.
- MUST NOT know anything about payments: no sort code, account number,
  currency or reference-length rules.
- MUST NOT add a live region to the field error. ErrorSummary takes focus;
  announcing both would repeat the message.
- MUST NOT add props, states or behaviour that are not listed below.

## API

- Field: `id: string` (supplied by the caller so ErrorSummary can link to and
  focus the control), `label: string`, `hint?: string`, `error?: string` (the
  same text ErrorSummary lists), `optional?: boolean` (default `false`),
  `children: ReactElement` (one control). Field passes `id`,
  `aria-describedby` and `aria-invalid` to its control through React context.
- TextInput: `value: string` (controlled only), `onChange: (value: string) =>
  void`, `name?`, and `autoComplete?`, `inputMode?`, `spellCheck?` typed from
  `InputHTMLAttributes<HTMLInputElement>` and passed straight through with no
  defaults. In production, TextInput outside a Field renders normally.

## States

DOM order: label, hint, error, input, with `--spacing-xs` between each. Error
VoiceOver wording to be confirmed by hand.

## Acceptance criteria

Unit tests in jsdom:

- AC-1 Field renders a native `label` whose `for` equals `id`, and a TextInput inside it renders a native `input type="text"` with that `id`, found by role `textbox` with an accessible name equal to `label`, or `label` plus " (optional)" when `optional` is true.
- AC-2 With `hint` and no `error`, the input's `aria-describedby` is exactly `${id}-hint` and that element's text is the hint. With neither `hint` nor `error`, the input has no `aria-describedby` and no `aria-invalid`.
- AC-3 With `error`, the input has `aria-invalid="true"`; the element with id `${id}-error` has the text content "Error: <error>" and no `aria-live` or `role` attribute; and `aria-describedby` is `${id}-hint ${id}-error` with a hint, or `${id}-error` without one.
- AC-4 Typing " ab C12 " calls `onChange` once per keystroke, the last call receiving exactly " ab C12 "; after blur the input's value is still " ab C12 ". Re-rendering with an `error` added leaves the value and `document.activeElement` unchanged.
- AC-5 The input has no `placeholder`, `disabled`, `readonly`, `required` or `tabindex` attribute, and is reachable with Tab and left with Shift + Tab.
- AC-6 Outside production, rendering TextInput without a surrounding Field throws an error.

Real browser, in the Storybook test project:

- AC-7 The input's height is at least the computed `--spacing-target`. While the input has keyboard focus, the computed `outline` and `box-shadow` match Button's AC-15 values.
- AC-8 At a viewport 320 CSS px wide, with a long label, hint and error, the document's `scrollWidth` is not greater than its `clientWidth`. Every story, including the Default and the Error story, has zero axe violations.
- AC-9 Without an error, the input's computed border is 1px wide in the computed value of `--color-outline-strong`. With an error, it is 2px wide in the computed value of `--color-danger`.

## Required or chosen

Keyboard: no APG pattern applies; the native `input` and `label` give all key
behaviour and none is written.

| Decision | Basis |
|---|---|
| Programmatic label and name | Required: WCAG 1.3.1, 3.3.2, 4.1.2 |
| Error as text with a hidden "Error: " prefix | Text required: WCAG 3.3.1, 1.4.1. Prefix: design choice. |
| Contrast against `--color-surface` | Required: WCAG 1.4.3, 1.4.11. Error text and error border `--color-danger` 5.08:1 (needs 4.5:1 and 3:1); hint `--color-on-surface-variant` 5.79:1; default border `--color-outline-strong` 3.69:1, not `--color-outline` (dividers only). |
| Error border from 1px outline-strong to 2px danger | Design choice, not a rule and not from GOV.UK. Matches Figma. |
| "(optional)" in the label text, no native `required` | Design choice (GOV.UK pattern). Keeps visible label and accessible name the same: WCAG 2.5.3. |
| Visible focus, 44px target | Focus required: WCAG 2.4.7. 44px: design choice, stricter than the 24px AA minimum. |
| Reflow at 320 CSS px | Required: WCAG 1.4.10 |
| Field and TextInput as two components | Design choice: Field owns the label, hint, error and ids once, so MoneyInput and later controls reuse it instead of repeating that wiring. |

## Tokens used

`--color-on-surface`, `--color-on-surface-variant`, `--color-surface`,
`--color-outline-strong`, `--color-danger`, `--color-focus` and
`--color-on-focus` (through `focus-ring`), `--spacing-target`, `--spacing-xs`,
`--spacing-sm`, `--radius-sm`, `--text-body`.

## Open questions

None.
