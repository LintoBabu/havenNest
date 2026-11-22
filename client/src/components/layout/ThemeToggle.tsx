import { Moon, Sun } from "lucide-react";
import { useResolvedTheme, useTheme } from "@/hooks/useTheme";

export function ThemeToggle() {
  const theme = useResolvedTheme();
  const setTheme = useTheme((state) => state.setTheme);
  const next = theme === "dark" ? "light" : "dark";
  const Icon = next === "dark" ? Moon : Sun;
  const label = `Switch to ${next} theme`;
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      className="grid size-10 place-items-center rounded-xl text-zinc-600 transition hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
      aria-label={label}
      title={label}
    >
      <Icon className="size-5" />
    </button>
  );
}
