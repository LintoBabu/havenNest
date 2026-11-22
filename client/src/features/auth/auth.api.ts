import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api-client";
import type { User } from "@/types/api";
import { useAuthStore } from "./auth.store";

export type SignInValues = { identifier: string; password: string };
export type SignUpValues = { email: string; username: string; password: string; displayName?: string };

export const authApi = {
  signIn: (body: SignInValues) => apiRequest<User>("/auth/sign-in", { method: "POST", body }),
  forgotPassword: (identifier: string) =>
    apiRequest<{ message: string }>("/auth/forgot-password", { method: "POST", body: { identifier } }),
  resetPassword: (token: string, password: string) =>
    apiRequest<void>("/auth/reset-password", { method: "POST", body: { token, password } }),
  signUp: (body: SignUpValues) => apiRequest<User>("/auth/sign-up", { method: "POST", body }),
  google: (idToken: string) => apiRequest<User>("/auth/google", { method: "POST", body: { idToken } }),
  signOut: () => apiRequest<void>("/auth/sign-out", { method: "POST" }),
  me: () => apiRequest<User>("/auth/me"),
};

/** Wraps an auth call so a successful response stores the user. */
function useSessionMutation<TVars>(request: (vars: TVars) => Promise<User>) {
  const setUser = useAuthStore((s) => s.setUser);
  return useMutation({ mutationFn: request, onSuccess: setUser });
}

export const useSignIn = () => useSessionMutation(authApi.signIn);
export const useSignUp = () => useSessionMutation(authApi.signUp);
export const useGoogleSignIn = () => useSessionMutation(authApi.google);

export function useSignOut() {
  const clearUser = useAuthStore((s) => s.clearUser);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.signOut,
    onSuccess: () => {
      clearUser();
      queryClient.clear();
      window.location.replace("/sign-in");
    },
    onError: () => toast.error("Could not sign out. Try again."),
  });
}
