import { Module } from '@nestjs/common';

import { SubscriptionController } from './subscription.controller.js';
import { SubscriptionService } from './subscription.service.js';

import { PlanRepository } from './repositories/plan.repository.js';
import { SubscriptionRepository } from './repositories/subscription.repository.js';

import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  imports: [PrismaModule],
  controllers: [SubscriptionController],
  providers: [
    SubscriptionService,
    PlanRepository,
    SubscriptionRepository,
  ],
})
export class SubscriptionModule {}