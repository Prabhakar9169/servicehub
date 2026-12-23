
import { api } from "@/lib/api/axios";

import type { Plan } from "../types/plan";
import type { BusinessOnboardingFormValues } from "../schemas/business-onboarding.schema";

export type ActivateTrialPayload = BusinessOnboardingFormValues & {
  planId: number;
};

export const subscriptionApi = {
  getPlans: async (): Promise<Plan[]> => {
    const response = await api.get<Plan[]>("/subscription/plans");

    return response.data;
  },

  activateTrial: async (data: ActivateTrialPayload) => {
    const response = await api.post("/subscription/trial", data);

    return response.data;
  },
};
