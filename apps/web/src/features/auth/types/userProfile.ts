
export type PlatformRole = "USER" | "ADMIN";

export type BusinessRole = "OWNER" | "MANAGER" | "STAFF";

export type SubscriptionStatus =
  | "TRIALING"
  | "ACTIVE"
  | "PAST_DUE"
  | "CANCELLED"
  | "EXPIRED";

export type BillingInterval = "MONTHLY" | "YEARLY";

export interface SubscriptionPlan {
  id: number;
  name: string;
  code: string;
  billingInterval: BillingInterval;
  price: string;
  currency: string;
}

export interface BusinessSubscription {
  id: string;
  status: SubscriptionStatus;
  startsAt: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelledAt: string | null;
  endedAt: string | null;
  plan: SubscriptionPlan;
  trialEndsAt: string | null;
}

export interface ProfileBusiness {
  role: BusinessRole;
  subscription: BusinessSubscription | null;
}

export interface Profile {
  id: string;
  name: string;
  email: string;
  platformRole: PlatformRole;
  isActive: boolean;
  isEmailVerified: boolean;
  businesses?: ProfileBusiness[];
}
