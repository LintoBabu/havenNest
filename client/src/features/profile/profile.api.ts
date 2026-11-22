import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import type { MemberProfile, User } from "@/types/api";
import { useAuthStore } from "../auth/auth.store";

const memberProfileKey = (userId: string) => ["listings", "member", userId] as const;

export type ProfileUpdate = Partial<{
  username: string;
  displayName: string;
  email: string;
  avatar: string;
  password: string;
  /** Required by the API when changing the email or password. */
  currentPassword: string;
}>;

export function useMemberProfile(userId: string) {
  return useQuery({
    queryKey: memberProfileKey(userId),
    queryFn: ({ signal }) => apiRequest<MemberProfile>(`/users/${userId}/profile`, { signal }),
  });
}

export function useUpdateProfile(userId: string) {
  const setUser = useAuthStore((s) => s.setUser);
  const queryClient = useQueryClient();
  return useMutation({
    scope: { id: `profile:${userId}` },
    mutationFn: (body: ProfileUpdate) => apiRequest<User>(`/users/${userId}`, { method: "PATCH", body }),
    onSuccess: (user) => {
      setUser(user);
      void queryClient.invalidateQueries({ queryKey: ["users", userId] });
      void queryClient.invalidateQueries({ queryKey: memberProfileKey(userId) });
    },
  });
}

export function useDeleteAccount(userId: string) {
  const clearUser = useAuthStore((s) => s.clearUser);
  const queryClient = useQueryClient();
  return useMutation({
    scope: { id: `profile:${userId}` },
    mutationFn: () => apiRequest<void>(`/users/${userId}`, { method: "DELETE" }),
    onSuccess: () => {
      clearUser();
      queryClient.clear();
    },
  });
}
