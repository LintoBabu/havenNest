import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type ChipProps = {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  icon?: ReactNode;
};

/** A pill-shaped checkbox, used for filters and amenities. */
export function ToggleChip({ checked, onChange, children, icon }: ChipProps) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium ring-1 transition select-none",
        checked
          ? "bg-brand-50 text-brand-800 ring-brand-300 dark:bg-brand-950 dark:text-brand-200 dark:ring-brand-800"
          : "bg-surface text-zinc-700 ring-stroke hover:bg-surface-muted dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-800 dark:hover:bg-zinc-800",
      )}
    >
      {icon}
      {children}
    </button>
  );
}

type SegmentedProps<T extends string> = {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  label: string;
};

/** A row of mutually exclusive options (like a radio group). */
export function SegmentedControl<T extends string>({ value, onChange, options, label }: SegmentedProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex w-fit gap-1 rounded-xl bg-surface-muted p-1 ring-1 ring-stroke/70 select-none dark:bg-zinc-900 dark:ring-zinc-800">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "rounded-lg px-4 py-1.5 text-sm font-medium transition",
            value === option.value
              ? "bg-brand-100 text-brand-900 ring-1 ring-brand-700/15 dark:bg-brand-950 dark:text-brand-300 dark:ring-brand-800"
              : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
