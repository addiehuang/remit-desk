import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, userEvent as syntheticUserEvent, within } from "storybook/test";

import { TextInput } from "../TextInput/TextInput";
import { Field } from "./Field";

// Browser acceptance criteria AC-7 to AC-9 from specs/components/field.md.
// The axe half of AC-8 (zero violations, including the Default and the Error
// story) is enforced for every story by the a11y addon, with `a11y.test` set
// to "error" in .storybook/preview.tsx.
//
// Every token is resolved by its full name, such as "--color-danger". Tailwind
// emits a theme variable to :root only when its name appears in a scanned
// source file, so naming the tokens here is also what makes them readable at
// runtime.

const ID = "payee-name";
const LABEL = "Payee name";
const HINT = "The name on the payee's bank account";
const ERROR = "Enter the payee name";

const LONG_LABEL = "Name of the business or person who will receive this payment";
const LONG_HINT =
  "Use the name exactly as it appears on the payee's bank account, including any trading name";
const LONG_ERROR =
  "Enter the payee name as it appears on their bank account, including any trading name";

// ---------------------------------------------------------------------------
// Helpers

function assertTokenDefined(token: string): void {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  if (raw === "") {
    throw new Error(
      `Token ${token} is not defined at runtime. Check that Storybook loads src/app/globals.css through Tailwind.`,
    );
  }
}

// Resolves a colour token to the same serialisation the browser uses for any
// computed colour, by applying it to a throwaway element.
function computedColour(token: string): string {
  assertTokenDefined(token);
  const probe = document.createElement("span");
  probe.style.color = `var(${token})`;
  document.body.append(probe);
  const colour = getComputedStyle(probe).color;
  probe.remove();
  return colour;
}

function computedLength(token: string): number {
  assertTokenDefined(token);
  const probe = document.createElement("span");
  probe.style.display = "block";
  probe.style.width = `var(${token})`;
  document.body.append(probe);
  const width = probe.getBoundingClientRect().width;
  probe.remove();
  return width;
}

// Real keyboard input exists only in the Storybook test project, where Vitest
// drives the browser through Playwright. Elsewhere the synthetic event is used.
type RealUserEvent = (typeof import("vitest/browser"))["userEvent"];

async function realUserEvent(): Promise<RealUserEvent | null> {
  if (!(globalThis as { __vitest_browser__?: boolean }).__vitest_browser__) return null;
  const { userEvent } = await import("vitest/browser");
  return userEvent;
}

// Reading a computed style mid-transition would fail a correct component, so
// every check that follows a state change waits for animations to finish.
async function settled(element: HTMLElement): Promise<void> {
  await Promise.all(element.getAnimations().map((animation) => animation.finished));
}

function getInput(canvasElement: HTMLElement, name: string): HTMLElement {
  return within(canvasElement).getByRole("textbox", { name });
}

// Chrome serialises each computed shadow layer as
// "<colour> <x> <y> <blur> <spread>", with an optional trailing "inset".
const SHADOW_LAYER = /^(.*?)\s+(-?[\d.]+px)\s+(-?[\d.]+px)\s+(-?[\d.]+px)\s+(-?[\d.]+px)(\s+inset)?$/;

function shadowLayers(boxShadow: string): { colour: string; spread: string }[] {
  const layers: string[] = [];
  let depth = 0;
  let current = "";
  for (const char of boxShadow) {
    if (char === "(") depth += 1;
    if (char === ")") depth -= 1;
    if (char === "," && depth === 0) {
      layers.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  layers.push(current.trim());
  return layers.flatMap((layer) => {
    const match = SHADOW_LAYER.exec(layer);
    return match ? [{ colour: match[1], spread: match[5] }] : [];
  });
}

// ---------------------------------------------------------------------------
// Checks, one per acceptance criterion

function checkTargetSize(input: HTMLElement): void {
  const target = computedLength("--spacing-target");
  expect(input.getBoundingClientRect().height, "AC-7 height").toBeGreaterThanOrEqual(target);
}

// The same values as Button's AC-15: the focus-ring utility is shared.
function checkFocusRing(input: HTMLElement): void {
  const style = getComputedStyle(input);
  expect(style.outlineStyle, "AC-7 outline is drawn").not.toBe("none");
  expect(style.outlineWidth, "AC-7 outline width").toBe("3px");
  expect(style.outlineColor, "AC-7 outline colour").toBe(computedColour("--color-focus"));
  expect(style.outlineOffset, "AC-7 outline offset").toBe("2px");

  const onFocus = computedColour("--color-on-focus");
  const inner = shadowLayers(style.boxShadow).find(
    (layer) => layer.spread === "2px" && layer.colour === onFocus,
  );
  expect(inner, `AC-7 a 2px box-shadow in --color-on-focus, got "${style.boxShadow}"`).toBeDefined();
}

function checkBorder(input: HTMLElement, width: string, token: string): void {
  const style = getComputedStyle(input);
  expect(style.borderTopStyle, "AC-9 border is drawn").not.toBe("none");
  expect(style.borderTopWidth, "AC-9 border width").toBe(width);
  expect(style.borderTopColor, "AC-9 border colour").toBe(computedColour(token));
}

// ---------------------------------------------------------------------------
// Stories

type DemoProps = { label: string; hint?: string; error?: string };

// A parent that owns the value, as a real form does.
function FieldDemo({ label, hint, error }: DemoProps) {
  const [value, setValue] = useState("");
  return (
    <Field id={ID} label={label} hint={hint} error={error}>
      <TextInput value={value} onChange={setValue} />
    </Field>
  );
}

const meta = {
  title: "Components/Field",
  component: FieldDemo,
  args: { label: LABEL, hint: HINT },
} satisfies Meta<typeof FieldDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement, step }) => {
    const input = getInput(canvasElement, LABEL);
    await step("AC-7 target size", () => checkTargetSize(input));
    await step("AC-9 default border", () => checkBorder(input, "1px", "--color-outline-strong"));
  },
};

export const Focus: Story = {
  play: async ({ canvasElement, step }) => {
    const input = getInput(canvasElement, LABEL);
    await step("Focus the input with Tab", async () => {
      (document.activeElement as HTMLElement | null)?.blur();
      const real = await realUserEvent();
      if (real) await real.tab();
      else await syntheticUserEvent.tab();
      expect(document.activeElement, "Tab reaches the input").toBe(input);
    });
    await step("AC-7 two-layer focus ring", async () => {
      await settled(input);
      checkFocusRing(input);
    });
  },
};

// Named ErrorState in code so it does not shadow the global Error; shown as
// "Error" in Storybook.
export const ErrorState: Story = {
  name: "Error",
  args: { error: ERROR },
  play: async ({ canvasElement, step }) => {
    const input = getInput(canvasElement, LABEL);
    await step("AC-7 target size", () => checkTargetSize(input));
    await step("AC-9 error border", () => checkBorder(input, "2px", "--color-danger"));
  },
};

export const LongContentReflow: Story = {
  args: { label: LONG_LABEL, hint: LONG_HINT, error: LONG_ERROR },
  parameters: {
    viewport: {
      options: {
        reflow320: {
          name: "320 CSS px (400% zoom on 1280 px)",
          styles: { width: "320px", height: "640px" },
          type: "mobile",
        },
      },
    },
  },
  globals: { viewport: { value: "reflow320", isRotated: false } },
  play: async ({ canvasElement, step }) => {
    getInput(canvasElement, LONG_LABEL);
    await step("AC-8 viewport is 320 CSS px wide", () => {
      expect(window.innerWidth).toBe(320);
    });
    await step("AC-8 no horizontal scroll", () => {
      const page = document.documentElement;
      expect(page.scrollWidth, "AC-8 no horizontal scroll").toBeLessThanOrEqual(page.clientWidth);
    });
  },
};
