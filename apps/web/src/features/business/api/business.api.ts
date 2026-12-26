
import { api } from "@/lib/api/axios";
import type {
  UserBusiness,
  BusinessDashboard,
  UpdateBusinessPayload,
  UpdateBusinessResponse,
} from "../types/business.types";

export const businessApi = {
  getMyBusinesses: async (): Promise<UserBusiness[]> => {
    const response = await api.get<UserBusiness[]>("/businesses");
    return response.data;
  },

  getDashboardOverview: async (): Promise<BusinessDashboard> => {
    const response = await api.get<BusinessDashboard>(
      "/businesses/dashboard",
    );
    return response.data;
  },

  updateBusiness: async (
    businessId: number,
    payload: UpdateBusinessPayload,
  ): Promise<UpdateBusinessResponse> => {
    const response = await api.put<UpdateBusinessResponse>(
      `/businesses/${businessId}`,
      payload,
    );

    return response.data;
  },
};
