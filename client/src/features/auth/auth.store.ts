import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@/types/api";

type AuthState = {
  user: User | null;
  setUser: (user: User) => void;
  clearUser: () => void;
};

/**
 * The signed-in user, remembered across reloads. The real session lives in an httpOnly cookie;
 * this is only a copy for the UI, re-checked against GET /api/auth/me when the app starts.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      clearUser: () => set({ user: null }),
    }),
    { name: "havennest-auth", version: 2 },
  ),
);

export const useCurrentUser = () => useAuthStore((s) => s.user);
