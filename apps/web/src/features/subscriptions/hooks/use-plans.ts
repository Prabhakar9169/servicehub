
import { useQuery } from "@tanstack/react-query";

import { subscriptionApi } from "../api/subscription.api";

export const PLANS_QUERY_KEY = ["subscriptions", "plans"] as const;

export function usePlans() {
  return useQuery({
    queryKey: PLANS_QUERY_KEY,
    queryFn: subscriptionApi.getPlans,
    staleTime: 5 * 60 * 1000,
  });
}
