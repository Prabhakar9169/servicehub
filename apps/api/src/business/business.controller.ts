
import {
  Controller,
  Get,
  UseGuards,
  Req,
} from '@nestjs/common';

import type { Request } from 'express';

import { BusinessService } from './business.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

@Controller('businesses')
@UseGuards(JwtAuthGuard)
export class BusinessController {
  constructor(
    private readonly businessService: BusinessService,
  ) {}

  @Get()
  getUserBusinesses(@Req() request: Request) {
    return this.businessService.getUserBusinesses(
      request.user!.id,
    );
  }

  @Get('dashboard')
getDashboardOverview(@Req() request: Request) {
  return this.businessService.getDashboardOverview(
    request.user!.id,
  );
}
}
