import { useQuery } from "@tanstack/react-query";
import { businessApi } from "../api/business.api";

export const BUSINESS_DASHBOARD_QUERY_KEY = [
  "businesses",
  "dashboard",
] as const;

export function useBusinessDashboard(enabled = true) {
  return useQuery({
    queryKey: BUSINESS_DASHBOARD_QUERY_KEY,
    queryFn: businessApi.getDashboardOverview,
    enabled,
    staleTime: 60 * 1000,
    retry: 1,
  });
}