import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import type { User } from "@/types/api";
import { useAuthStore } from "./auth.store";

export type SignInValues = { email: string; password: string };
export type SignUpValues = SignInValues & { username: string };
export type GoogleProfile = { email: string; name?: string; photo?: string };

export const authApi = {
  signIn: (body: SignInValues) => apiRequest<User>("/auth/sign-in", { method: "POST", body }),
  signUp: (body: SignUpValues) => apiRequest<User>("/auth/sign-up", { method: "POST", body }),
  google: (body: GoogleProfile) => apiRequest<User>("/auth/google", { method: "POST", body }),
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
    onSettled: () => {
      clearUser();
      queryClient.clear();
    },
  });
}
