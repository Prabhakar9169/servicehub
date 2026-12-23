
import { api } from "@/lib/api/axios";

export interface CustomerLookupResult {
  exists: boolean;
  customer: {
    id: number;
    name: string;
    phone: string;
    email: string | null;
    notes: string | null;
    _count: {
      bookings: number;
    };
  } | null;
  conflict: boolean;
  message?: string;
}

export interface Customer {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  notes: string | null;
  businessId: number;
  createdAt: string;
  updatedAt: string;
  _count?: {
    bookings: number;
  };
}

export interface CustomerListResponse {
  data: Customer[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CustomerBooking {
  id: number;
  startsAt: string;
  endsAt: string;
  status: string;
  serviceName: string;
  servicePrice: number | string;
  service?: {
    id: number;
    name: string;
  };
  staff?: {
    id: number;
    name: string;
  } | null;
}

export interface CustomerDetails extends Customer {
  bookings: CustomerBooking[];
}

export interface GetCustomersParams {
  search?: string;
  page?: number;
  limit?: number;
}

export interface CreateCustomerPayload {
  name: string;
  phone: string;
  email?: string;
  notes?: string;
}

export type UpdateCustomerPayload =
  Partial<CreateCustomerPayload>;

export const customersApi = {
  getAll: async (params?: GetCustomersParams) => {
    const response = await api.get<CustomerListResponse>(
      "/customers",
      { params },
    );
    return response.data;
  },

  getById: async (id: number) => {
    const response = await api.get<CustomerDetails>(
      `/customers/${id}`,
    );
    return response.data;
  },

  create: async (data: CreateCustomerPayload) => {
    const response = await api.post<Customer>(
      "/customers",
      data,
    );
    return response.data;
  },

  update: async (
    id: number,
    data: UpdateCustomerPayload,
  ) => {
    const response = await api.patch<Customer>(
      `/customers/${id}`,
      data,
    );
    return response.data;
  },

  delete: async (id: number) => {
    const response = await api.delete(`/customers/${id}`);
    return response.data;
  },

  lookup: async (params: {
  phone?: string;
  email?: string;
}): Promise<CustomerLookupResult> => {
  const response = await api.get<CustomerLookupResult>(
    "/customers/lookup",
    { params },
  );

  return response.data;
},

 
};
