
import { useMutation } from "@tanstack/react-query";

import { authApi } from "../api/auth.api";
import type { VerifySignupOtpPayload } from "../types/auth.types";

export function useVerifySignupOtp() {
  return useMutation({
    mutationFn: (payload: VerifySignupOtpPayload) =>
      authApi.verifySignupOtp(payload),
  });
}
