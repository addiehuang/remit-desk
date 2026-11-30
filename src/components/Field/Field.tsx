"use client";

import { createContext, useContext, type ReactElement } from "react";

// What Field hands to its one control. React context needs a Client Component:
// node_modules/next/dist/docs/01-app/01-getting-started/05-server-and-client-components.md
export type FieldControl = {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
};

const FieldContext = createContext<FieldControl | null>(null);

/** Read by controls such as TextInput. Null outside a Field. */
export function useFieldControl(): FieldControl | null {
  return useContext(FieldContext);
}

export type FieldProps = {
  /** Becomes the control's id. Supplied by the caller so ErrorSummary can link to and focus the control. */
  id: string;
  label: string;
  hint?: string;
  /** The same text ErrorSummary lists. Field shows it; it never decides it. */
  error?: string;
  optional?: boolean;
  /** One control. */
  children: ReactElement;
};

/**
 * Gives one form control its visible label, an optional hint and an optional
 * error message, and wires them to the control.
 *
 * Use it around every form control, including TextInput and MoneyInput. Do not
 * use it to validate: the form decides what is wrong, and errors appear only
 * after submit (ADR-002).
 *
 * Accessibility:
 * - The accessible name comes from the native label. "(optional)" is part of
 *   the label text, so the visible label and the name stay the same.
 * - The hint, then the error, are linked with `aria-describedby`.
 * - While there is an error the control has `aria-invalid="true"`, and the
 *   message starts with a visually hidden "Error: ".
 * - The error is not a live region: ErrorSummary takes focus instead.
 */
export function Field({ id, label, hint, error, optional = false, children }: FieldProps) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ");

  const control: FieldControl = {
    id,
    "aria-describedby": describedBy === "" ? undefined : describedBy,
    "aria-invalid": error ? true : undefined,
  };

  return (
    <div className="flex flex-col gap-xs">
      <label htmlFor={id} className="text-body text-on-surface">
        {optional ? `${label} (optional)` : label}
      </label>
      {hint ? (
        <p id={hintId} className="text-body text-on-surface-variant">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-body text-danger">
          <span className="sr-only">Error: </span>
          {error}
        </p>
      ) : null}
      <FieldContext.Provider value={control}>{children}</FieldContext.Provider>
    </div>
  );
}
