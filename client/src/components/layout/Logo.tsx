import { House } from "lucide-react";
import { Link } from "react-router";

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 font-semibold tracking-tight select-none" aria-label="HavenNest home">
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-sm">
        <House className="size-5" strokeWidth={2.25} />
      </span>
      <span className="text-lg">
        Haven<span className="text-brand-600 dark:text-brand-400">Nest</span>
      </span>
    </Link>
  );
}
