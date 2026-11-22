import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Theme = "light" | "dark";

const deviceTheme = () => window.matchMedia("(prefers-color-scheme: dark)");
const readDeviceTheme = (): Theme => deviceTheme().matches ? "dark" : "light";

function subscribeToDeviceTheme(onChange: () => void) {
  const preference = deviceTheme();
  preference.addEventListener("change", onChange);
  return () => preference.removeEventListener("change", onChange);
}

export const useTheme = create<{ theme: Theme | "system"; setTheme: (theme: Theme) => void }>()(
  persist(
    (set) => ({
      theme: "system",
      setTheme: (theme) => set({ theme }),
    }),
    { name: "havennest-theme" },
  ),
);

export function useResolvedTheme(): Theme {
  const theme = useTheme((state) => state.theme);
  const preference = useSyncExternalStore(subscribeToDeviceTheme, readDeviceTheme);
  return theme === "dark" || theme === "light" ? theme : preference;
}
