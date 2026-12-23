
import { api } from "@/lib/api/axios";

export interface StaffService {
  id: number;
  serviceId: number;
  staffId: number;
  service: {
    id: number;
    name: string;
    price: number;
    isActive: boolean;
  };
}

export interface Staff {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  professionId: number | null;
  isActive: boolean;
  businessId: number;
  createdAt: string;
  updatedAt: string;
  profession: {
    id: number;
    name: string;
  } | null;
  staffServices: StaffService[];
}

export interface StaffListResponse {
  data: Staff[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface GetStaffParams {
  search?: string;
  isActive?: boolean;
  professionId?: number;
  page?: number;
  limit?: number;
}

export interface CreateStaffPayload {
  name: string;
  email?: string;
  phone?: string;
  professionId?: number;
  isActive?: boolean;
  serviceIds?: number[];
}

export type UpdateStaffPayload = Partial<CreateStaffPayload>;

export const staffApi = {
  getAll: async (params?: GetStaffParams) => {
    const response = await api.get<StaffListResponse>("/staff", {
      params,
    });
    return response.data;
  },

  getById: async (id: number) => {
    const response = await api.get<Staff>(`/staff/${id}`);
    return response.data;
  },

  create: async (data: CreateStaffPayload) => {
    const response = await api.post<Staff>("/staff", data);
    return response.data;
  },

  update: async (id: number, data: UpdateStaffPayload) => {
    const response = await api.patch<Staff>(`/staff/${id}`, data);
    return response.data;
  },

  updateStatus: async (id: number, isActive: boolean) => {
    const response = await api.patch<Staff>(`/staff/${id}/status`, {
      isActive,
    });
    return response.data;
  },

  assignServices: async (id: number, serviceIds: number[]) => {
    const response = await api.put<Staff>(`/staff/${id}/services`, {
      serviceIds,
    });
    return response.data;
  },

  delete: async (id: number) => {
    const response = await api.delete(`/staff/${id}`);
    return response.data;
  },
};
