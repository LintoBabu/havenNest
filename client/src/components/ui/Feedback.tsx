import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const badgeTones = {
  neutral: "bg-zinc-900/75 text-white backdrop-blur",
  brand: "bg-brand-600 text-white",
  amber: "bg-amber-400 text-amber-950",
  outline: "ring-1 ring-zinc-200 text-zinc-700 dark:ring-zinc-700 dark:text-zinc-300",
} as const;

export function Badge({
  tone = "neutral",
  className,
  ...props
}: ComponentProps<"span"> & { tone?: keyof typeof badgeTones }) {
  return (
    <span
      className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold select-none", badgeTones[tone], className)}
      {...props}
    />
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-xl bg-zinc-200/80 dark:bg-zinc-800", className)} aria-hidden />;
}

export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-card)] bg-surface ring-1 ring-stroke/65 dark:bg-zinc-900 dark:ring-zinc-800",
        className,
      )}
      {...props}
    />
  );
}

type EmptyStateProps = { icon: ReactNode; title: string; description?: string; action?: ReactNode };

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border border-dashed border-zinc-300 px-6 py-16 text-center dark:border-zinc-700">
      <div className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
        {icon}
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      {description && <p className="max-w-sm text-sm text-zinc-500">{description}</p>}
      {action}
    </div>
  );
}

export function Spinner({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-24 text-zinc-500">
      <span className="size-5 animate-spin rounded-full border-2 border-zinc-300 border-t-brand-600" />
      <span className="text-sm">{label}…</span>
    </div>
  );
}
