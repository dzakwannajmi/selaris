"use client";

type CheckProps = {
  label: string;
  checked: boolean;
  /** Some of the rows below it are ticked, but not all. */
  partly?: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
};

export function Check({ label, checked, partly = false, onChange, className = "" }: CheckProps) {
  return (
    <label className={`grid min-h-11 w-11 shrink-0 cursor-pointer place-items-center ${className}`}>
      <span className="sr-only">{label}</span>
      <input
        ref={(box) => { if (box) box.indeterminate = partly; }}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-5 cursor-pointer accent-ulin"
      />
    </label>
  );
}
