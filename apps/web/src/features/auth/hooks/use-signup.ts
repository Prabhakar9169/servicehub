import { useMutation } from "@tanstack/react-query";

import { authApi } from "../api/auth.api";
import type { SignupPayload } from "../types/auth.types";

export function useSignup() {
  return useMutation({
    mutationFn: (payload: SignupPayload) =>
      authApi.signup(payload),
  });
}