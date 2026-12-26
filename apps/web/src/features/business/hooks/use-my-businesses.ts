import { useQuery , useMutation, useQueryClient } from "@tanstack/react-query";
import { businessApi } from "../api/business.api";

import type { UpdateBusinessPayload } from "../types/business.types";

export const MY_BUSINESSES_QUERY_KEY = [
  "businesses",
  "my-businesses",
] as const;

export function useMyBusinesses(enabled = true) {
  return useQuery({
    queryKey: MY_BUSINESSES_QUERY_KEY,
    queryFn: businessApi.getMyBusinesses,
    enabled,
    staleTime: 5 * 60 * 1000,
  });
}




export function useUpdateBusiness() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      businessId,
      payload,
    }: {
      businessId: number;
      payload: UpdateBusinessPayload;
    }) => businessApi.updateBusiness(businessId, payload),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: MY_BUSINESSES_QUERY_KEY,
      });
    },
  });
}
