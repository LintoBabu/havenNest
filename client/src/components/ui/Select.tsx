import * as RadixSelect from "@radix-ui/react-select";
import { Check, ChevronDown, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type SelectOption<T extends string> = { value: T; label: string; icon?: LucideIcon };

type SelectProps<T extends string> = {
  value: T;
  onChange: (value: T) => void;
  options: SelectOption<T>[];
  /** Accessible name, e.g. "Sort listings". */
  label: string;
  className?: string;
  /** "field" matches text inputs; "ghost" blends into darker surfaces like the hero search bar. */
  variant?: "field" | "ghost";
};

/** Accessible, themed dropdown (Radix Select) that replaces the browser's native <select>. */
export function Select<T extends string>({ value, onChange, options, label, className, variant = "field" }: SelectProps<T>) {
  return (
    <RadixSelect.Root value={value} onValueChange={(v) => onChange(v as T)}>
      <RadixSelect.Trigger
        aria-label={label}
        className={cn(
          "group inline-flex h-11 items-center justify-between gap-2 rounded-xl px-3.5 text-sm font-medium whitespace-nowrap transition outline-none",
          "focus-visible:ring-2 focus-visible:ring-brand-500 data-[state=open]:ring-2 data-[state=open]:ring-brand-500",
          variant === "field"
            ? "bg-surface text-zinc-900 ring-1 ring-stroke hover:bg-brand-50 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-800 dark:hover:bg-zinc-800"
            : "bg-surface-muted text-zinc-800 hover:bg-brand-100 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700",
          className,
        )}
      >
        <RadixSelect.Value />
        <RadixSelect.Icon>
          <ChevronDown className="size-4 text-zinc-500 transition-transform duration-200 group-data-[state=open]:rotate-180" />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal>
        <RadixSelect.Content
          position="popper"
          sideOffset={6}
          className={cn(
            "z-50 min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl bg-surface p-1 shadow-xl ring-1 shadow-zinc-950/10 ring-stroke dark:bg-zinc-900 dark:ring-zinc-800",
            "data-[state=open]:animate-pop-in",
          )}
        >
          <RadixSelect.Viewport>
            {options.map(({ value, label, icon: Icon }) => (
              <RadixSelect.Item
                key={value}
                value={value}
                className={cn(
                  "relative flex cursor-pointer items-center rounded-lg py-2 pr-3 pl-8 text-sm outline-none select-none",
                  "text-zinc-700 data-[highlighted]:bg-surface-muted data-[highlighted]:text-zinc-900 dark:text-zinc-300 dark:data-[highlighted]:bg-zinc-800 dark:data-[highlighted]:text-white",
                  "data-[state=checked]:font-semibold",
                )}
              >
                <RadixSelect.ItemIndicator className="absolute left-2.5">
                  <Check className="size-4 text-brand-600 dark:text-brand-400" />
                </RadixSelect.ItemIndicator>
                <RadixSelect.ItemText>
                  {Icon ? (
                    <span className="inline-flex items-center gap-2">
                      <Icon aria-hidden className="size-4 shrink-0 text-brand-700 dark:text-brand-400" />
                      {label}
                    </span>
                  ) : label}
                </RadixSelect.ItemText>
              </RadixSelect.Item>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}
