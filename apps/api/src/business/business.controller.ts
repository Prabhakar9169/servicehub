
import {
  Controller,
  Get,
  Put,
  UseGuards,
  Req,
  Param,
  ParseIntPipe,
  Body,
} from '@nestjs/common';

import type { Request } from 'express';

import { BusinessService } from './business.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { UpdateBusinessDto } from './dto/update-business.dto.js';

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

  @Put(':businessId')
  updateBusiness(
    @Req() request: Request,
    @Param('businessId', ParseIntPipe) businessId: number,
    @Body() updateBusinessDto: UpdateBusinessDto,
  ) {
    return this.businessService.updateBusiness(
      request.user!.id,
      businessId,
      updateBusinessDto,
    );
  }
}
