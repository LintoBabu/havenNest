import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/api-client";
import type { ReceivedEnquiry, SentEnquiry } from "@/types/api";

export const enquiryKeys = {
  received: ["enquiries", "received"] as const,
  sent: ["enquiries", "sent"] as const,
};

export type EnquiryInput = { message: string; phone?: string };

export function useSendEnquiry(listingId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: EnquiryInput) => apiRequest(`/enquiries/${listingId}`, { method: "POST", body }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: enquiryKeys.sent }),
  });
}

export const useReceivedEnquiries = () =>
  useQuery({ queryKey: enquiryKeys.received, queryFn: () => apiRequest<ReceivedEnquiry[]>("/enquiries/received") });

export const useSentEnquiries = () =>
  useQuery({ queryKey: enquiryKeys.sent, queryFn: () => apiRequest<SentEnquiry[]>("/enquiries/sent") });

export function useMarkEnquiryRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest(`/enquiries/${id}/read`, { method: "POST" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: enquiryKeys.received }),
  });
}
