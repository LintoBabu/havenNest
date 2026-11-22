import { cn } from "@/lib/utils";

export const inputClasses = cn(
  "w-full rounded-xl bg-white px-3.5 py-2.5 text-sm text-zinc-900 ring-1 ring-zinc-200 transition",
  "placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-brand-500",
  "dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-800 dark:placeholder:text-zinc-500",
  "aria-[invalid=true]:ring-red-500",
);
