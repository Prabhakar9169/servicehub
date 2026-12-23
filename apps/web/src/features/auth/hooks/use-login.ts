import { useMutation } from "@tanstack/react-query";

import { authApi } from "../api/auth.api";
import type { LoginPayload } from "../types/auth.types";

export function useLogin() {
  return useMutation({
    mutationFn: (payload: LoginPayload) =>
      authApi.login(payload),
  });
}