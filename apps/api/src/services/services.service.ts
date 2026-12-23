
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';

import { ServicesRepository } from './repositories/services.repository.js';
import { CreateServiceDto } from './dto/create-service.dto.js';
import { UpdateServiceDto } from './dto/update-service.dto.js';

@Injectable()
export class ServicesService {
  constructor(
    private readonly servicesRepository: ServicesRepository,
  ) {}

  private async getOwnerBusinessId(userId: string): Promise<number> {
    const membership =
      await this.servicesRepository.findOwnerBusiness(userId);

    if (!membership) {
      throw new ForbiddenException(
        'You do not have permission to manage services',
      );
    }

    return membership.businessId;
  }

  private validateDuration(
    durationValue?: number | null,
    durationUnit?: string | null,
  ) {
    const hasValue = durationValue !== undefined && durationValue !== null;
    const hasUnit = durationUnit !== undefined && durationUnit !== null;

    if (hasValue !== hasUnit) {
      throw new BadRequestException(
        'Duration value and duration unit must be provided together',
      );
    }
  }

  async createService(userId: string, data: CreateServiceDto) {
    const businessId = await this.getOwnerBusinessId(userId);

    this.validateDuration(data.durationValue, data.durationUnit);

    return this.servicesRepository.create(businessId, {
      name: data.name,
      description: data.description || null,
      price: data.price,
      durationValue: data.durationValue ?? null,
      durationUnit: data.durationUnit ?? null,
      isActive: data.isActive ?? true,
    });
  }

  async getAllServices(userId: string) {
    const businessId = await this.getOwnerBusinessId(userId);

    return this.servicesRepository.findAll(businessId);
  }

  async getServiceById(userId: string, serviceId: number) {
    const businessId = await this.getOwnerBusinessId(userId);

    const service = await this.servicesRepository.findOne(
      businessId,
      serviceId,
    );

    if (!service) {
      throw new NotFoundException('Service not found');
    }

    return service;
  }

  async updateService(
    userId: string,
    serviceId: number,
    data: UpdateServiceDto,
  ) {
    const businessId = await this.getOwnerBusinessId(userId);

    const existingService = await this.servicesRepository.findOne(
      businessId,
      serviceId,
    );

    if (!existingService) {
      throw new NotFoundException('Service not found');
    }

    const nextDurationValue =
      data.durationValue !== undefined
        ? data.durationValue
        : existingService.durationValue;

    const nextDurationUnit =
      data.durationUnit !== undefined
        ? data.durationUnit
        : existingService.durationUnit;

    this.validateDuration(nextDurationValue, nextDurationUnit);

    const updatedService = await this.servicesRepository.update(
      businessId,
      serviceId,
      {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.description !== undefined && {
          description: data.description || null,
        }),
        ...(data.price !== undefined && { price: data.price }),
        ...(data.durationValue !== undefined && {
          durationValue: data.durationValue,
        }),
        ...(data.durationUnit !== undefined && {
          durationUnit: data.durationUnit,
        }),
        ...(data.isActive !== undefined && { isActive: data.isActive }),
      },
    );

    if (!updatedService) {
      throw new NotFoundException('Service not found');
    }

    return updatedService;
  }

  async deleteService(userId: string, serviceId: number) {
    const businessId = await this.getOwnerBusinessId(userId);

    const deleted = await this.servicesRepository.delete(
      businessId,
      serviceId,
    );

    if (!deleted) {
      throw new NotFoundException('Service not found');
    }

    return {
      message: 'Service deleted successfully',
    };
  }
}
