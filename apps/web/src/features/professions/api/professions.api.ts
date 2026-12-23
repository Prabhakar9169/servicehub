
import { api } from "@/lib/api/axios";

export type Profession = {
  id: number;
  name: string;
  isActive: boolean;
  businessId: number;
  createdAt: string;
  updatedAt: string;
  _count?: {
    staff: number;
  };
};

export type ProfessionStatus = "ALL" | "ACTIVE" | "INACTIVE";

export type CreateProfessionPayload = {
  name: string;
  isActive?: boolean;
};

export type UpdateProfessionPayload = Partial<CreateProfessionPayload>;

export type GetProfessionsParams = {
  status?: ProfessionStatus;
};

export const professionsApi = {
  getAll: async (params?: GetProfessionsParams): Promise<Profession[]> => {
    const { data } = await api.get<Profession[]>("/professions", {
      params,
    });

    return data;
  },

  getById: async (id: number): Promise<Profession> => {
    const { data } = await api.get<Profession>(`/professions/${id}`);

    return data;
  },

  create: async (
    payload: CreateProfessionPayload,
  ): Promise<Profession> => {
    const { data } = await api.post<Profession>("/professions", payload);

    return data;
  },

  update: async (
    id: number,
    payload: UpdateProfessionPayload,
  ): Promise<Profession> => {
    const { data } = await api.patch<Profession>(
      `/professions/${id}`,
      payload,
    );

    return data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/professions/${id}`);
  },
};
