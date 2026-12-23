import {
  useMutation,
  useQuery,
} from "@tanstack/react-query";

import {
  paymentApi,
  type VerifyPaymentPayload,
} from "../api/payment.api";

export const paymentKeys = {
  all: ["payments"] as const,

  status: (orderId: string) =>
    [...paymentKeys.all, "status", orderId] as const,
};

export function useCreateRenewalOrder() {
  return useMutation({
    mutationFn: paymentApi.createRenewalOrder,
  });
}

export function useVerifyPayment() {
  return useMutation({
    mutationFn: (payload: VerifyPaymentPayload) =>
      paymentApi.verifyPayment(payload),
  });
}

export function usePaymentStatus(
  orderId: string,
  enabled: boolean,
) {
  return useQuery({
    queryKey: paymentKeys.status(orderId),

    queryFn: () => paymentApi.getPaymentStatus(orderId),

    enabled: enabled && Boolean(orderId),

    refetchInterval: (query) => {
      const status = query.state.data?.payment.status;

      if (
        status === "SUCCESS" ||
        status === "FAILED"
      ) {
        return false;
      }

      return 5000;
    },

    retry: false,
    refetchOnWindowFocus: true,
  });
}