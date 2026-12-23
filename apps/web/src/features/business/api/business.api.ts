import { api } from "@/lib/api/axios";
import type { UserBusiness, BusinessDashboard } from "../types/business.types";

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
};