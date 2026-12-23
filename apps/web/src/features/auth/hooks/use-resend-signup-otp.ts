
import { useMutation } from "@tanstack/react-query";

import { authApi } from "../api/auth.api";
import type { ResendSignupOtpPayload } from "../types/auth.types";

export function useResendSignupOtp() {
  return useMutation({
    mutationFn: (payload: ResendSignupOtpPayload) =>
      authApi.resendSignupOtp(payload),
  });
}
