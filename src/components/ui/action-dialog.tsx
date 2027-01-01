"use client";

import { useActionState, useEffect, useRef } from "react";
import { EMPTY_STATE, type FormState } from "@/lib/form";
import { button } from "./button";
import { FadeDialog } from "./fade-dialog";
import { Field, TextArea } from "./field";
import { FormMessage, useErrorFocus } from "./form-parts";

type ActionDialogProps = {
  /** Text on the button that opens the dialog; the same words confirm it. */
  label: string;
  busy: string;
  title: string;
  children: React.ReactNode;
  action: (previous: FormState, formData: FormData) => Promise<FormState>;
  /** Sent along with the form, such as the id of the order. */
  hidden: Record<string, string>;
  field?: { name: string; label: string; hint?: string; long?: boolean; maxLength: number };
  danger?: boolean;
  className?: string;
};

/** Asks before doing something that cannot be undone, with one text field when the action needs it. */
export function ActionDialog({ label, busy, title, children, action, hidden, field, danger, className = button.secondary }: ActionDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, submit, pending] = useActionState(action, EMPTY_STATE);
  const form = useErrorFocus(state);
  const Control = field?.long ? TextArea : Field;

  useEffect(() => {
    if (state.done) dialog.current?.close();
  }, [state]);

  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()} className={className}>{label}</button>
      <FadeDialog ref={dialog} title={title}>
        <form ref={form} action={submit} noValidate className="grid gap-5 p-6">
          <FormMessage>{state.message}</FormMessage>
          <div>{children}</div>
          {Object.entries(hidden).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
          {field && (
            <Control
              label={field.label}
              hint={field.hint}
              name={field.name}
              maxLength={field.maxLength}
              required
              defaultValue={state.values[field.name]}
              error={state.errors[field.name]}
            />
          )}
          <div className="flex flex-wrap justify-end gap-3">
            <button type="button" onClick={() => dialog.current?.close()} className={button.secondary}>Kembali</button>
            <button type="submit" disabled={pending} className={danger ? button.danger : button.primary}>{pending ? busy : label}</button>
          </div>
        </form>
      </FadeDialog>
    </>
  );
}
