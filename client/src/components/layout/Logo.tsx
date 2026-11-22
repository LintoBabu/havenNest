import { House } from "lucide-react";
import { Link } from "react-router";
import { cn } from "@/lib/utils";

type LogoProps = {
  /** "sm" for compact spots like overlays on photos. */
  size?: "md" | "sm";
  /** "light" uses white text, for dark or photo backgrounds. */
  tone?: "default" | "light";
  className?: string;
};

export function Logo({ size = "md", tone = "default", className }: LogoProps) {
  const small = size === "sm";
  return (
    <Link
      to="/"
      aria-label="HavenNest home"
      className={cn("flex items-center font-semibold tracking-tight select-none", small ? "gap-1.5" : "gap-2", className)}
    >
      <span
        className={cn(
          "grid place-items-center bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm",
          small ? "size-7 rounded-lg" : "size-9 rounded-xl",
        )}
      >
        <House className={small ? "size-4" : "size-5"} strokeWidth={2.25} />
      </span>
      <span className={cn(small ? "text-sm" : "text-lg", tone === "light" && "text-white")}>
        Haven
        <span className={tone === "light" ? "text-brand-300" : "text-brand-600 dark:text-brand-400"}>Nest</span>
      </span>
    </Link>
  );
}
