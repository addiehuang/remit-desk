# Field and TextInput: manual accessibility check

Spec: specs/components/field.md
Tested by: addiehuang
Date: 2026-12-03
Build: local Storybook, `pnpm storybook`, http://localhost:6006
Environment: macOS 26.5.1, Safari

## Before you start: run the automated checks

Run them first, so the manual pass covers only what needs a person:

```bash
pnpm test --run
```

Write the result here:

- Command run: `pnpm test --run`
- Result: 4 test files passed, 31 tests passed, 0 failed (Field: 6 unit, 4 Storybook in Chromium; Button: 13 unit, 8 Storybook in Chromium). Run on 2026-12-01.

| Automated | Where |
|---|---|
| Label, accessible name, "(optional)" in the name | AC-1 (unit) |
| Hint and error linked with `aria-describedby`, hint first; `aria-invalid` | AC-2, AC-3 (unit) |
| Hidden "Error: " prefix, no live region on the error | AC-3 (unit) |
| Typed text unchanged, after blur and after an error appears; focus not moved | AC-4 (unit) |
| No placeholder, disabled, readonly, required or tabindex; Tab and Shift + Tab | AC-5 (unit) |
| 44px height and the two-layer focus ring | AC-7, Default, Focus and Error stories |
| 320 CSS px with a long label, hint and error: no horizontal scroll | AC-8, LongContentReflow story |
| Zero axe violations | AC-8, every story |
| Border 1px `--color-outline-strong`, 2px `--color-danger` in error | AC-9, Default and Error stories |

The automated checks prove that each part is there, in jsdom and in Chromium.
They cannot tell you whether it is easy to see, or what a screen reader
actually says. That is what the rows below are for.

## Set up

Open each story on its own, without the Storybook sidebar, so the sidebar does
not sit in the tab order:

- Default: http://localhost:6006/iframe.html?id=components-field--default&viewMode=story
- Focus: http://localhost:6006/iframe.html?id=components-field--focus&viewMode=story
- Error: http://localhost:6006/iframe.html?id=components-field--error-state&viewMode=story
- LongContentReflow: http://localhost:6006/iframe.html?id=components-field--long-content-reflow&viewMode=story

In every story except LongContentReflow:

- Label: "Payee name"
- Hint: "The name on the payee's bank account"
- Error, in the Error story only: "Enter the payee name"

Each story holds only the field. There is no form and no other focusable
element, so Shift + Tab leaves the field for the page itself, and Enter has no
form to submit.

## Keyboard only, no screen reader

One row per key in the spec's keyboard behaviour. Use the Default story. Click
the empty page first, so focus starts on the page.

| # | Action | Expected | Actual | Pass |
|---|---|---|---|---|
| 1 | Tab | Focus moves to the input. The two-layer focus ring (dark outer ring, white inner ring) appears around it. | Focus moved to the input. The dark outer ring and the white inner ring appeared. | Pass |
| 2 | Shift + Tab, with the input focused | Focus leaves the input. The focus ring disappears. | Focus left the input and the ring disappeared. | Pass |
| 3 | Type " ab C12 " (a space first and a space last), then press Tab | The input shows exactly " ab C12 ": nothing trimmed, nothing changed to upper or lower case | After Tab, JSON.stringify of the input value returned " ab C12 ". Both spaces were kept, nothing was trimmed, and the case did not change. | Pass |
| 4 | Space, in the input | A space is typed. The page does not scroll. | A space was typed. The page did not scroll. | Pass |
| 5 | Enter, in the input | Nothing happens. There is no form in the story. | Nothing happened. | Pass |
| 6 | Escape, in the input | Nothing happens. The text stays. | Nothing happened. | Pass |

## States, by sight

One row per state in the spec.

| # | State | Action | Expected | Actual | Pass |
|---|---|---|---|---|---|
| 1 | default | Look at the Default story next to the Figma file | It matches the design. The label, hint and input read as one group. The border shows clearly where to type. | Matches the Figma Field component, Default variant. | Pass |
| 2 | focus | Focus story, or click the empty page in Default and press Tab | The focus ring is easy to see at a glance, from normal viewing distance | The focus ring is clearly visible at a glance. | Pass |
| 3 | error | Look at the Error story | The error message clearly belongs to this field. The 2px red border is noticeable without looking for it. The message, not the colour, tells you what is wrong. | The error message is clearly visible above the input. The 2px red border is obvious. | Pass |

## VoiceOver on Safari, macOS

Start: Cmd + F5 (or press Touch ID three times while holding Cmd). VO means
Control + Option held together. Next item: VO + right arrow. Read the current
item again: VO + F3. Read the whole page from the top: VO + A. Stop: Cmd + F5.

Turn on the caption panel so you can read what VoiceOver says: VoiceOver
Utility (VO + F8) > Visuals > Caption Panel.

In Safari, Tab only moves through every item if "Press Tab to highlight each
item on a webpage" is on: Safari > Settings > Advanced.

Click inside the story page first so VoiceOver is reading the page, not the
Safari toolbar.

The exact words differ between VoiceOver versions. What matters is that the
name, the role, the invalid state and the description are all there, in that
order.

| # | Action | Expected announcement | Actual announcement | Pass |
|---|---|---|---|---|
| 1 | Default story: press Tab to the input | "Payee name, edit text", then after a short pause "The name on the payee's bank account" | "Payee name The name on the payee's bank account, edit text". The hint is read before the role. Name, hint and role are all present. | Pass |
| 2 | Default story: VO + A from the top | The label, the hint and the input are each read once, in that order. The label is not read as a separate, unconnected line before the input. | Stepping with VO + right arrow, the stops were in order: "Payee name", then "The name on the payee's bank account". The input itself was announced as in row 1. | Pass |
| 3 | Default story: type " ab C12 ", then VO + F3 | "Payee name, edit text", the typed value, then the hint | "ab C12, contents selected, Payee name The name on the payee's bank account, edit text". The value was read as typed. | Pass |
| 4 | Error story: press Tab to the input | "Payee name, invalid data, edit text", then "The name on the payee's bank account. Error: Enter the payee name" | "Payee name The name on the payee's bank account Error: Enter the payee name, invalid data, edit text". Name, hint, error with the "Error: " prefix, invalid state and role are all present. | Pass |
| 5 | Error story: VO + right arrow through the page | The error line is read as "Error: Enter the payee name", with the word "Error" | The stops were in order: "Payee name", "The name on the payee's bank account", "Error: Enter the payee name". The word "Error" is spoken. | Pass |
| 6 | Error story: watch the caption panel when the story first loads | VoiceOver does not announce the error by itself. There is no live region. | After reloading the Error story, nothing was announced. | Pass |

## NVDA on Firefox, Windows

Skip this section if you have no Windows machine, and say so under Findings.

Not tested. No Windows device available. Planned for the Phase 2 screen reader pass.

Start: Ctrl + Alt + N. NVDA key: Insert (or Caps Lock in laptop layout). Next
form field in browse mode: F. Read the focused item: NVDA + Tab. Stop:
NVDA + Q.

Turn on the speech viewer so you can read what NVDA says: NVDA menu
(NVDA + N) > Tools > Speech viewer.

| # | Action | Expected announcement | Actual announcement | Pass |
|---|---|---|---|---|
| 1 | Default story: press Tab to the input | "Payee name, edit, The name on the payee's bank account, blank" | Not tested. | n/a |
| 2 | Default story: press F in browse mode | "Payee name, edit, blank" (NVDA may also read the hint) | Not tested. | n/a |
| 3 | Error story: press Tab to the input | "Payee name, edit, invalid entry, The name on the payee's bank account Error: Enter the payee name, blank" | Not tested. | n/a |
| 4 | Error story: when the story first loads | NVDA does not announce the error by itself | Not tested. | n/a |

## Zoom and contrast

| # | Check | Expected | Actual | Pass |
|---|---|---|---|---|
| 1 | LongContentReflow story in Safari at 400% zoom (Cmd + plus, on a 1280 px wide window) | No horizontal scrolling. The label, hint and error wrap onto several lines, and none is cut off. WCAG 1.4.10. | Done in Chrome at 400% zoom on the standalone iframe.html page, not in Safari. window.innerWidth was 320, and scrollWidth and clientWidth were both 320, so there is no horizontal scrolling. The label, hint and error wrap onto several lines and nothing is cut off. | Pass |
| 2 | Reduced motion on (System Settings > Accessibility > Display > Reduce motion) | Nothing animates. The component has no transitions, so this should look the same as with it off. | Nothing animated. It looked the same as with the setting off. | Pass |
| 3 | Windows forced colours (Settings > Accessibility > Contrast themes, pick any), Default and Error stories | The input border and the focus ring stay visible. The error is still recognisable by its text and the thicker border, with the red gone. | Checked with Chrome DevTools forced-colors emulation (active), not on Windows. The border and the focus ring stayed visible. The error was recognisable by its text and the thicker border. | Pass |
| 4 | Increase contrast on macOS (System Settings > Accessibility > Display > Increase contrast) | The border, the focus ring and the error are still visible | The border, the focus ring and the error all stayed visible. | Pass |

## Findings

| # | What happened | Severity | Issue or PR |
|---|---|---|---|
| 1 | NVDA on Firefox, Windows was not tested. No Windows device available. | Low (coverage gap) | None yet. Planned for the Phase 2 screen reader pass. |
| 2 | Forced colours were checked with Chrome DevTools emulation only, not on Windows contrast themes. | Low (coverage gap) | None yet. Planned for the Phase 2 screen reader pass. |
| 3 | The 400% zoom check ran in Chrome instead of Safari. | Info | None. |
| 4 | The first VoiceOver pass ran in the Storybook UI, with the sidebar on the page, instead of on the standalone iframe.html pages. | Info | None yet. Recheck on the standalone pages in the Phase 2 pass. |
| 5 | The absence of a live region was checked on page load only. No story shows an error appearing after an interaction. | Info | None yet. Revisit when the Flow A confirm step is built. |

## Verdict

Pass with findings