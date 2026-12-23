
export type BillingInterval = "MONTHLY" | "YEARLY";

export interface Plan {
  id: number;
  name: string;
  code: string;
  description: string;
  price: string;
  currency: string;
  billingInterval: BillingInterval;
  trialDays: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
