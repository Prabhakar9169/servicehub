import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';

import { PlanRepository } from './repositories/plan.repository.js';
import { SubscriptionRepository } from './repositories/subscription.repository.js';
import { ActivateTrialDto } from './dto/activate-trial.dto.js';

@Injectable()
export class SubscriptionService {
  constructor(
    private readonly planRepository: PlanRepository,
    private readonly subscriptionRepository: SubscriptionRepository,
  ) {}

  async getAvailablePlans() {
    return this.planRepository.findActivePlans();
  }

  async activateFreeTrial(userId: string, data: ActivateTrialDto) {
    const result = await this.subscriptionRepository.activateFreeTrial({
      userId,
      planId: data.planId,
      businessName: data.name,
      description: data.description,
      email: data.email,
      phone: data.phone,
      website: data.website,
      gstNumber: data.gstNumber,
      country: data.country,
      state: data.state,
      city: data.city,
      postalCode: data.postalCode,
    });

    if (result.reason !== null) {
      switch (result.reason) {
        case 'PLAN_UNAVAILABLE':
          throw new NotFoundException('Selected plan is unavailable');

        case 'BUSINESS_ALREADY_EXISTS':
          throw new ConflictException('You already own a business');

        case 'TRIAL_NOT_AVAILABLE':
          throw new BadRequestException(
            'Free trial is not available for this plan',
          );

        case 'TRIAL_ALREADY_USED':
          throw new ConflictException('You have already used your free trial');
      }
    }

    return {
      message: 'Free trial activated successfully',

      business: {
        id: result.business.id,
        name: result.business.name,
        slug: result.business.slug,
        status: result.business.status,
        currency: result.business.currency,
        timezone: result.business.timezone,
      },

      subscription: {
        id: result.subscription.id,
        status: result.subscription.status,
        startsAt: result.subscription.startsAt,
        trialEndsAt: result.subscription.trialEndsAt,
        currentPeriodStart: result.subscription.currentPeriodStart,
        currentPeriodEnd: result.subscription.currentPeriodEnd,
      },
    };
  }
}
