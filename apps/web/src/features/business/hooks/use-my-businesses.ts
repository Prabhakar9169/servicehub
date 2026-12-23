import { useQuery } from "@tanstack/react-query";
import { businessApi } from "../api/business.api";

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