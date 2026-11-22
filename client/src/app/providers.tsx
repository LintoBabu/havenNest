import { useEffect, type ReactNode } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { authApi } from "@/features/auth/auth.api";
import { useAuthStore } from "@/features/auth/auth.store";
import { setUnauthorizedHandler } from "@/lib/api-client";
import { queryClient } from "@/lib/query-client";
import { useTheme } from "@/hooks/useTheme";

/** On start-up, confirm the remembered user still has a valid session cookie. */
function SessionSync() {
  useEffect(() => {
    const { user, setUser, clearUser } = useAuthStore.getState();
    setUnauthorizedHandler(clearUser);
    if (user) authApi.me().then(setUser).catch(() => clearUser());
  }, []);
  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  const theme = useTheme((s) => s.theme);
  const toastTheme = theme === "system" ? "system" : theme;
  return (
    <QueryClientProvider client={queryClient}>
      <SessionSync />
      {children}
      <Toaster position="bottom-right" richColors closeButton theme={toastTheme} />
    </QueryClientProvider>
  );
}
