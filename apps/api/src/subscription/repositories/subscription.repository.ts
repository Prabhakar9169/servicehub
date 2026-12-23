
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { randomUUID } from 'node:crypto';

type ActivateTrialData = {
  userId: string;
  planId: number;
  businessName: string;
  description?: string;
  email?: string;
  phone?: string;
  website?: string;
  gstNumber?: string;
  country: string;
  state: string;
  city: string;
  postalCode: string;
};

@Injectable()
export class SubscriptionRepository {
  constructor(private readonly prisma: PrismaService) {}

  async activateFreeTrial(data: ActivateTrialData) {
    return this.prisma.$transaction(async (tx) => {
      // 1. Check whether the selected plan exists and is active
      const plan = await tx.plan.findFirst({
        where: {
          id: data.planId,
          isActive: true,
        },
      });

      if (!plan) {
        return { reason: 'PLAN_UNAVAILABLE' as const };
      }

      // 2. Check whether the user already owns a business
const existingBusiness = await tx.businessMember.findFirst({
  where: {
    userId: data.userId,
    role: 'OWNER',
  },
  select: {
    businessId: true,
  },
});

if (existingBusiness) {
  return { reason: 'BUSINESS_ALREADY_EXISTS' as const };
}

      // 2. Check whether this plan offers a free trial
      if (plan.trialDays <= 0) {
        return { reason: 'TRIAL_NOT_AVAILABLE' as const };
      }

      // 3. Atomically claim the user's lifetime free trial
      const trialClaim = await tx.user.updateMany({
        where: {
          id: data.userId,
          hasUsedFreeTrial: false,
          isActive: true,
        },
        data: {
          hasUsedFreeTrial: true,
        },
      });

      if (trialClaim.count !== 1) {
        return { reason: 'TRIAL_ALREADY_USED' as const };
      }

      // 4. Generate a unique business slug
      const baseSlug = data.businessName
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

      const slug = `${baseSlug}-${randomUUID().slice(0, 8)}`;

      // 5. Create business
      const business = await tx.business.create({
        data: {
          name: data.businessName,
          slug,
          description: data.description,
          email: data.email,
          phone: data.phone,
          website: data.website,
          gstNumber: data.gstNumber || null,
          country: data.country,
          state: data.state,
          city: data.city,
          postalCode: data.postalCode,
        },
      });

      // 6. Assign OWNER role to the logged-in user
      await tx.businessMember.create({
        data: {
          userId: data.userId,
          businessId: business.id,
          role: 'OWNER',
        },
      });

      // 7. Calculate trial expiry using the selected plan
      const now = new Date();
      const trialEndsAt = new Date(now);

      trialEndsAt.setDate(trialEndsAt.getDate() + plan.trialDays);

      // 8. Create subscription
      const subscription = await tx.subscription.create({
        data: {
          businessId: business.id,
          planId: plan.id,
          status: 'TRIALING',
          startsAt: now,
          trialEndsAt,
          currentPeriodStart: now,
          currentPeriodEnd: trialEndsAt,
        },
      });

      return {
        reason: null,
        business,
        subscription,
      };
    });
  }
}
