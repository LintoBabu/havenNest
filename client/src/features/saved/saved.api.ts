import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import type { Listing } from "@/types/api";
import { useCurrentUser } from "../auth/auth.store";

export const savedKeys = {
  all: ["saved"] as const,
  ids: ["saved", "ids"] as const,
  list: ["saved", "list"] as const,
};

/** Ids of the listings the signed-in user saved (empty when signed out). */
export function useSavedIds() {
  const user = useCurrentUser();
  return useQuery({
    queryKey: savedKeys.ids,
    queryFn: () => apiRequest<string[]>("/me/saved/ids"),
    enabled: Boolean(user),
    staleTime: 5 * 60_000,
    select: (ids) => new Set(ids),
  });
}

export function useSavedListings() {
  return useQuery({ queryKey: savedKeys.list, queryFn: () => apiRequest<Listing[]>("/me/saved") });
}

/** Saves/unsaves with an optimistic update, so the heart responds instantly. */
export function useToggleSaved() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, save }: { id: string; save: boolean }) =>
      apiRequest<void>(`/me/saved/${id}`, { method: save ? "PUT" : "DELETE" }),
    onMutate: async ({ id, save }) => {
      await queryClient.cancelQueries({ queryKey: savedKeys.ids });
      const previous = queryClient.getQueryData<string[]>(savedKeys.ids);
      queryClient.setQueryData<string[]>(savedKeys.ids, (ids = []) =>
        save ? [...new Set([...ids, id])] : ids.filter((x) => x !== id),
      );
      return { previous };
    },
    onError: (_err, _vars, context) => queryClient.setQueryData(savedKeys.ids, context?.previous),
    onSettled: () => queryClient.invalidateQueries({ queryKey: savedKeys.all }),
  });
}
