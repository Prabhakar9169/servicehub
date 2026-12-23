
import { api } from "@/lib/api/axios";

export type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED"
  | "NO_SHOW";

export interface BookingCustomer {
  id: number;
  name: string;
  phone: string;
  email?: string | null;
}

export interface BookingService {
  id: number;
  name: string;
  price: number | string;
  durationValue: number;
  durationUnit: string;
}

export interface BookingStaff {
  id: number;
  name: string;
}

export interface Booking {
  id: number;
  businessId: number;
  customerId: number;
  serviceId: number;
  staffId: number | null;
  startsAt: string;
  endsAt: string;
  status: BookingStatus;
  notes?: string | null;
  serviceName: string;
  servicePrice: number | string;
  durationValue: number;
  durationUnit: string;
  customer: BookingCustomer;
  service: BookingService;
  staff?: BookingStaff | null;
  createdAt: string;
  updatedAt: string;
}

export interface BookingListResponse {
  data: Booking[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface CreateBookingPayload {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  serviceId: number;
  staffId?: number;
  startsAt: string;
  notes?: string;
}

export interface GetBookingsParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: BookingStatus | "ALL";
}

export const bookingsApi = {
  getAll: async (params: GetBookingsParams = {}) => {
    const { data } = await api.get<BookingListResponse>("/bookings", {
      params,
    });
    return data;
  },

  getById: async (id: number) => {
    const { data } = await api.get<Booking>(`/bookings/${id}`);
    return data;
  },

  create: async (payload: CreateBookingPayload) => {
    const { data } = await api.post<Booking>("/bookings", payload);
    return data;
  },

  updateStatus: async (id: number, status: BookingStatus) => {
    const { data } = await api.patch<Booking>(
      `/bookings/${id}/status`,
      { status }
    );
    return data;
  },

  cancel: async (id: number) => {
    const { data } = await api.patch<Booking>(`/bookings/${id}/cancel`);
    return data;
  },
};
