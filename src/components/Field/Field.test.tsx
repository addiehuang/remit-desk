import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, test, vi } from "vitest";

import { TextInput } from "../TextInput/TextInput";
import { Field } from "./Field";

const ID = "payee-name";
const LABEL = "Payee name";
const HINT = "The name on the payee's bank account";
const ERROR = "Enter the payee name";

type HarnessProps = {
  hint?: string;
  error?: string;
  optional?: boolean;
  onChange?: (value: string) => void;
};

// A parent that owns the value, as a real form does, so typing updates the
// controlled TextInput.
function Harness({ hint, error, optional, onChange }: HarnessProps) {
  const [value, setValue] = useState("");
  return (
    <Field id={ID} label={LABEL} hint={hint} error={error} optional={optional}>
      <TextInput
        value={value}
        onChange={(next) => {
          onChange?.(next);
          setValue(next);
        }}
      />
    </Field>
  );
}

describe("Field and TextInput", () => {
  test("AC-1: a native label for the id names a native text input with that id", () => {
    const { unmount } = render(<Harness />);

    const input = screen.getByRole("textbox", { name: LABEL });
    expect(input.tagName).toBe("INPUT");
    expect(input.getAttribute("type")).toBe("text");
    expect(input.id).toBe(ID);

    const label = document.querySelector(`label[for="${ID}"]`);
    expect(label).not.toBeNull();
    expect(label?.textContent).toBe(LABEL);

    unmount();
    render(<Harness optional />);
    expect(screen.getByRole("textbox", { name: `${LABEL} (optional)` })).toBeDefined();
  });

  test("AC-2: a hint alone is the only description, and with neither there is no description or invalid state", () => {
    const { unmount } = render(<Harness hint={HINT} />);

    const described = screen.getByRole("textbox", { name: LABEL });
    expect(described.getAttribute("aria-describedby")).toBe(`${ID}-hint`);
    expect(document.getElementById(`${ID}-hint`)?.textContent).toBe(HINT);

    unmount();
    render(<Harness />);

    const plain = screen.getByRole("textbox", { name: LABEL });
    expect(plain.hasAttribute("aria-describedby")).toBe(false);
    expect(plain.hasAttribute("aria-invalid")).toBe(false);
  });

  test("AC-3: an error marks the input invalid, reads 'Error: ' plus the message, and follows the hint in the description", () => {
    const { unmount } = render(<Harness hint={HINT} error={ERROR} />);

    const withHint = screen.getByRole("textbox", { name: LABEL });
    expect(withHint.getAttribute("aria-invalid")).toBe("true");
    expect(withHint.getAttribute("aria-describedby")).toBe(`${ID}-hint ${ID}-error`);

    const message = document.getElementById(`${ID}-error`);
    expect(message?.textContent).toBe(`Error: ${ERROR}`);
    expect(message?.hasAttribute("aria-live")).toBe(false);
    expect(message?.hasAttribute("role")).toBe(false);

    unmount();
    render(<Harness error={ERROR} />);

    const withoutHint = screen.getByRole("textbox", { name: LABEL });
    expect(withoutHint.getAttribute("aria-invalid")).toBe("true");
    expect(withoutHint.getAttribute("aria-describedby")).toBe(`${ID}-error`);
  });

  test("AC-4: the value is exactly what was typed, survives blur, and survives an error being added without moving focus", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const typed = " ab C12 ";
    const { rerender } = render(<Harness onChange={onChange} />);

    const input = screen.getByRole<HTMLInputElement>("textbox", { name: LABEL });
    await user.type(input, typed);

    expect(onChange).toHaveBeenCalledTimes(typed.length);
    expect(onChange).toHaveBeenLastCalledWith(typed);

    await user.tab();
    expect(input).not.toBe(document.activeElement);
    expect(input.value).toBe(typed);

    await user.click(input);
    const focusedBefore = document.activeElement;
    rerender(<Harness onChange={onChange} error={ERROR} />);

    const afterError = screen.getByRole<HTMLInputElement>("textbox", { name: LABEL });
    expect(afterError.value).toBe(typed);
    expect(document.activeElement).toBe(focusedBefore);
  });

  test("AC-5: no placeholder, disabled, readonly, required or tabindex, and reached and left with the keyboard", async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">Before</button>
        <Harness />
      </>,
    );

    const input = screen.getByRole("textbox", { name: LABEL });
    for (const attribute of ["placeholder", "disabled", "readonly", "required", "tabindex"]) {
      expect(input.hasAttribute(attribute), attribute).toBe(false);
    }

    const before = screen.getByRole("button", { name: "Before" });
    await user.tab();
    expect(document.activeElement).toBe(before);
    await user.tab();
    expect(document.activeElement).toBe(input);
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(before);
  });

  test("AC-6: outside production, TextInput without a surrounding Field throws", () => {
    expect(process.env.NODE_ENV).not.toBe("production");
    // React reports the thrown render error to the console; keep the output clean.
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      expect(() => render(<TextInput value="" onChange={() => {}} />)).toThrow();
    } finally {
      consoleError.mockRestore();
    }
  });
});
