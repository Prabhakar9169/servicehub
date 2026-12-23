

import { BusinessOnboardingForm } from "@/features/subscriptions/components/business-onboarding-form";

interface BusinessSetupPageProps {
  searchParams: Promise<{
    planId?: string;
  }>;
}

export default async function BusinessSetupPage({
  searchParams,
}: BusinessSetupPageProps) {
  const { planId } = await searchParams;
  const selectedPlanId = Number(planId);

  if (!Number.isInteger(selectedPlanId) || selectedPlanId < 1) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="text-center">
          <h1 className="text-xl font-semibold">
            No valid plan selected
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Please select a subscription plan first.
          </p>
        </div>
      </div>
    );
  }

  return <BusinessOnboardingForm planId={selectedPlanId} />;
}
