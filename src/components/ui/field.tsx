import { useId } from "react";

type Labels = { label: string; hint?: string; error?: string };

const box =
  "mt-1.5 w-full rounded-kontrol border border-garis bg-kapas px-3.5 aria-invalid:border-2 aria-invalid:border-bahaya";

/** The hint sits under the label and the error under the control; both are read out with it. */
function useLabels({ label, hint, error }: Labels) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  return {
    control: { id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy || undefined } as const,
    above: (
      <>
        <label htmlFor={id} className="font-medium">{label}</label>
        {hint && <p id={`${id}-hint`} className="text-abu">{hint}</p>}
      </>
    ),
    below: error && <p id={`${id}-error`} className="mt-1.5 text-bahaya">{error}</p>,
  };
}

type ControlProps<Tag extends "input" | "textarea" | "select"> = Labels & Omit<React.ComponentProps<Tag>, "id" | "className">;

export function Field({ label, hint, error, ...input }: ControlProps<"input">) {
  const { control, above, below } = useLabels({ label, hint, error });
  return <div>{above}<input {...input} {...control} className={`${box} h-12`} />{below}</div>;
}

export function TextArea({ label, hint, error, ...input }: ControlProps<"textarea">) {
  const { control, above, below } = useLabels({ label, hint, error });
  return <div>{above}<textarea rows={4} {...input} {...control} className={`${box} py-2.5`} />{below}</div>;
}

export function Select({ label, hint, error, ...input }: ControlProps<"select">) {
  const { control, above, below } = useLabels({ label, hint, error });
  return <div>{above}<select {...input} {...control} className={`${box} h-12`} />{below}</div>;
}
