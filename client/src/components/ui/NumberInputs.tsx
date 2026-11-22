import { useState, type ComponentProps } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { inputClasses } from "./input-styles";

type StepperProps = {
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  /** Accessible name, e.g. "Bedrooms". */
  label: string;
  id?: string;
};

/** − value + control for small counts like bedrooms; no tiny native spinner arrows. */
export function Stepper({ value, onChange, min, max, label, id }: StepperProps) {
  const safe = Number.isFinite(value) ? value : min;
  const set = (next: number) => onChange(Math.min(max, Math.max(min, next)));
  const buttonClass =
    "grid size-9 place-items-center rounded-lg text-zinc-700 transition hover:bg-surface-muted disabled:opacity-40 disabled:hover:bg-transparent dark:text-zinc-300 dark:hover:bg-zinc-800";

  return (
    <div
      id={id}
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuenow={safe}
      aria-valuemin={min}
      aria-valuemax={max}
      onKeyDown={(e) => {
        const step = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key];
        if (step) {
          e.preventDefault();
          set(safe + step);
        }
      }}
      className="inline-flex w-fit items-center gap-1 rounded-xl bg-surface p-1 ring-1 ring-stroke outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:bg-zinc-900 dark:ring-zinc-800"
    >
      <button type="button" tabIndex={-1} className={buttonClass} onClick={() => set(safe - 1)} disabled={safe <= min} aria-label={`Fewer ${label.toLowerCase()}`}>
        <Minus className="size-4" />
      </button>
      <span className="w-8 text-center font-semibold tabular-nums">{safe}</span>
      <button type="button" tabIndex={-1} className={buttonClass} onClick={() => set(safe + 1)} disabled={safe >= max} aria-label={`More ${label.toLowerCase()}`}>
        <Plus className="size-4" />
      </button>
    </div>
  );
}

const indian = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

type PriceInputProps = Omit<ComponentProps<"input">, "value" | "onChange" | "type"> & {
  value: number;
  onChange: (value: number) => void;
};

/** Rupee amount with a ₹ prefix and live Indian digit grouping (1,45,00,000) while typing. */
export function PriceInput({ value, onChange, className, onBlur, ...props }: PriceInputProps) {
  const [focused, setFocused] = useState(false);
  const display = Number.isFinite(value) && value > 0 ? indian.format(value) : "";

  return (
    <div className="relative">
      <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 font-medium text-zinc-500">₹</span>
      <input
        {...props}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={display}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, "").slice(0, 12);
          onChange(digits ? Number(digits) : Number.NaN);
        }}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        className={cn(inputClasses, "pl-8 tabular-nums", focused && "ring-2 ring-brand-500", className)}
      />
    </div>
  );
}
