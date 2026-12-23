export type BusinessRole = "OWNER" | "MANAGER" | "STAFF";

export interface UserBusiness {
  id: string;
  role: BusinessRole;

  business: {
    id: number;
    name: string;
    slug: string;
    status: string;
    currency: string;
    timezone: string;
    createdAt: string;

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