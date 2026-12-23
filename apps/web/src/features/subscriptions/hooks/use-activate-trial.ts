
import { useMutation } from "@tanstack/react-query";

import { subscriptionApi } from "../api/subscription.api";

export function useActivateTrial() {
  return useMutation({
    mutationFn: subscriptionApi.activateTrial,
  });
}
