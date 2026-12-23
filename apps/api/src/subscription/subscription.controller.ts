import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';

import type { Request } from 'express';

import { SubscriptionService } from './subscription.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { ActivateTrialDto } from './dto/activate-trial.dto.js';

@Controller('subscription')
export class SubscriptionController {
  constructor(
    private readonly subscriptionService: SubscriptionService,
  ) {}

  // Public API: Anyone can view available plans
  @Get('plans')
  getAvailablePlans() {
    return this.subscriptionService.getAvailablePlans();
  }

  // Protected API: Only logged-in users can activate a trial
  @Post('trial')
  @UseGuards(JwtAuthGuard)
  activateFreeTrial(
    @Req() request: Request,
    @Body() data: ActivateTrialDto,
  ) {
    return this.subscriptionService.activateFreeTrial(
      request.user!.id,
      data,
    );
  }
}