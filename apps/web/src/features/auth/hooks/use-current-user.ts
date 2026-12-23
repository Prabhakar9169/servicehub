
import { useQuery } from "@tanstack/react-query";

import { authApi } from "../api/auth.api";

export function useCurrentUser(enabled: boolean = true) {
  return useQuery({
    queryKey: ["auth", "current-user"],
    queryFn: authApi.getCurrentUser,
    enabled,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}
