"use client";

import type { InputHTMLAttributes } from "react";

import { useFieldControl } from "../Field/Field";

type NativeInputProps = InputHTMLAttributes<HTMLInputElement>;

export type TextInputProps = {
  /** Controlled only. */
  value: string;
  /** Receives exactly what was typed: no trimming, masking or formatting. */
  onChange: (value: string) => void;
  name?: string;
  autoComplete?: NativeInputProps["autoComplete"];
  inputMode?: NativeInputProps["inputMode"];
  spellCheck?: boolean;
};

const BASE =
  "min-h-target w-full rounded-sm bg-surface px-sm text-body text-on-surface focus-ring";
const VALID = "border border-outline-strong";
const INVALID = "border-2 border-danger";

/**
 * A single-line text control with no opinion about its value. Always rendered
 * inside a Field, which gives it its label, hint and error.
 *
 * Use it for free text such as a payee name or a payment reference. Do not use
 * it for money or bank details: those have their own controls. It fills the
 * width of its container; the caller constrains the width.
 */
export function TextInput({
  value,
  onChange,
  name,
  autoComplete,
  inputMode,
  spellCheck,
}: TextInputProps) {
  const control = useFieldControl();
  if (control === null && process.env.NODE_ENV !== "production") {
    throw new Error("TextInput must be rendered inside a Field, which gives it its label, hint and error.");
  }

  return (
    <input
      type="text"
      id={control?.id}
      aria-describedby={control?.["aria-describedby"]}
      aria-invalid={control?.["aria-invalid"]}
      className={`${BASE} ${control?.["aria-invalid"] ? INVALID : VALID}`}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      name={name}
      autoComplete={autoComplete}
      inputMode={inputMode}
      spellCheck={spellCheck}
    />
  );
}
