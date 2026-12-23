
import { api } from "@/lib/api/axios";

export type ServiceDurationUnit = "MINUTES" | "HOURS" | "DAYS";

export interface Service {
  id: number;
  name: string;
  description: string | null;
  price: number;
  durationValue: number | null;
  durationUnit: ServiceDurationUnit | null;
  isActive: boolean;
  businessId: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateServicePayload {
  name: string;
  description?: string;
  price: number;
  durationValue?: number;
  durationUnit?: ServiceDurationUnit;
  isActive: boolean;
}

export type UpdateServicePayload = Partial<CreateServicePayload> & {
  isActive?: boolean;
};

// Get all services
export async function fetchServices(): Promise<Service[]> {
  const response = await api.get<Service[]>("/services");
  return response.data;
}

// Get single service
export async function fetchServiceById(id: number): Promise<Service> {
  const response = await api.get<Service>(`/services/${id}`);
  return response.data;
}

// Create service
export async function createService(
  data: CreateServicePayload,
): Promise<Service> {
  const response = await api.post<Service>("/services", data);
  return response.data;
}

// Update service
export async function updateService(
  id: number,
  data: UpdateServicePayload,
): Promise<Service> {
  const response = await api.patch<Service>(`/services/${id}`, data);
  return response.data;
}

// Delete service
export async function deleteService(id: number): Promise<void> {
  await api.delete(`/services/${id}`);
}
