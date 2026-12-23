
import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Req,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import type { Request } from 'express';

import { ServicesService } from './services.service.js';
import { CreateServiceDto } from './dto/create-service.dto.js';
import { UpdateServiceDto } from './dto/update-service.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

@Controller('services')
@UseGuards(JwtAuthGuard)
export class ServicesController {
  constructor(
    private readonly servicesService: ServicesService,
  ) {}

  @Post()
  createService(
    @Req() request: Request,
    @Body() data: CreateServiceDto,
  ) {
    return this.servicesService.createService(
      request.user!.id,
      data,
    );
  }

  @Get()
  getAllServices(@Req() request: Request) {
    return this.servicesService.getAllServices(request.user!.id);
  }

  @Get(':id')
  getServiceById(
    @Req() request: Request,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.servicesService.getServiceById(
      request.user!.id,
      id,
    );
  }

  @Patch(':id')
  updateService(
    @Req() request: Request,
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateServiceDto,
  ) {
    return this.servicesService.updateService(
      request.user!.id,
      id,
      data,
    );
  }

  @Delete(':id')
  deleteService(
    @Req() request: Request,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.servicesService.deleteService(
      request.user!.id,
      id,
    );
  }
}
