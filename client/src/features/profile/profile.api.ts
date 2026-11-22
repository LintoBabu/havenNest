import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import type { User } from "@/types/api";
import { useAuthStore } from "../auth/auth.store";

export type ProfileUpdate = Partial<{
  username: string;
  email: string;
  avatar: string;
  password: string;
  /** Required by the API whenever `password` is set. */
  currentPassword: string;
}>;

export function useUpdateProfile(userId: string) {
  const setUser = useAuthStore((s) => s.setUser);
  return useMutation({
    mutationFn: (body: ProfileUpdate) => apiRequest<User>(`/users/${userId}`, { method: "PATCH", body }),
    onSuccess: setUser,
  });
}

export function useDeleteAccount(userId: string) {
  const clearUser = useAuthStore((s) => s.clearUser);
  return useMutation({
    mutationFn: () => apiRequest<void>(`/users/${userId}`, { method: "DELETE" }),
    onSuccess: clearUser,
  });
}
