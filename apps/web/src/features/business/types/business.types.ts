
export type BusinessRole = "OWNER" | "MANAGER" | "STAFF";

export interface UserBusiness {
  id: string;
  role: BusinessRole;

  business: {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    email: string | null;
    phone: string | null;
    website: string | null;
    gstNumber: string | null;
    country: string | null;
    state: string | null;
    city: string | null;
    postalCode: string | null;
    status: string;
    currency: string;
    timezone: string;
    createdAt: string;
    updatedAt: string;

    subscriptions: {
      id: string;
      status:
        | "TRIALING"
        | "ACTIVE"
        | "PAST_DUE"
        | "CANCELLED"
        | "EXPIRED";
      startsAt: string;
      trialEndsAt: string | null;
      currentPeriodStart: string;
      currentPeriodEnd: string | null;
      cancelledAt: string | null;
      endedAt: string | null;

      plan: {
        id: number;
        name: string;
        code: string;
        billingInterval: "MONTHLY" | "YEARLY";
        price: string | number;
        currency: string;
      };
    }[];
  };
}

export interface BusinessDashboard {
  totalCustomers: number;
  totalStaff: number;
  totalBookings: number;
  totalRevenue: number;
  totalProfessions: number;
  totalServices: number;
  name: string;
  description: string;
}




export interface UpdateBusinessPayload {
  name: string;
  description?: string;
  email?: string;
  phone?: string;
  website?: string;
  gstNumber?: string;
  country?: string;
  state?: string;
  city?: string;
  postalCode?: string;
}

export interface UpdateBusinessResponse {
  message: string;
  business: UserBusiness["business"];
}

