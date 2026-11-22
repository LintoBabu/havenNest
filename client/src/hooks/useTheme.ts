import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Theme = "light" | "dark" | "system";

const prefersDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches;

/** Adds or removes the `dark` class on <html>. */
export function applyTheme(theme: Theme) {
  const dark = theme === "dark" || (theme === "system" && prefersDark());
  document.documentElement.classList.toggle("dark", dark);
}

export const useTheme = create<{ theme: Theme; setTheme: (theme: Theme) => void }>()(
  persist(
    (set) => ({
      theme: "system",
      setTheme: (theme) => {
        applyTheme(theme);
        set({ theme });
      },
    }),
    { name: "havennest-theme", onRehydrateStorage: () => (state) => state && applyTheme(state.theme) },
  ),
);
