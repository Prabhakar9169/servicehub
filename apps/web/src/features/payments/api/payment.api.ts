
import { api } from "@/lib/api/axios";

export interface CreateRenewalOrderResponse {
  message: string;
  payment: {
    id: string;
    amount: number;
    currency: string;
    status: string;
  };
  razorpay: {
    keyId: string;
    orderId: string;
  };
  business: {
    id: number;
    name: string;
  };
  plan: {
    id: number;
    name: string;
    price: string;
  };
}

export interface VerifyPaymentPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface PaymentStatusResponse {
  payment: {
    id: string;
    status: "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";
    amount: string;
    currency: string;
    paidAt: string | null;
    razorpayOrderId: string;
  };
}

export const paymentApi = {
  createRenewalOrder: async () => {
    const response = await api.post<CreateRenewalOrderResponse>(
      "/payments/renewal/order",
    );

    return response.data;
  },

  verifyPayment: async (payload: VerifyPaymentPayload) => {
    const response = await api.post(
      "/payments/renewal/verify",
      payload,
    );

    return response.data;
  },

  getPaymentStatus: async (orderId: string) => {
    const response = await api.get<PaymentStatusResponse>(
      "/payments/renewal/status",
      {
        params: { orderId },
      },
    );

    return response.data;
  },


getRenewalDetails: async () => {
  const response = await api.get("/payments/renewal/details");
  return response.data;
},

};
