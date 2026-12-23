import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';

import { StaffRepository } from './repositories/staff.repository.js';
import { CreateStaffDto } from './dto/create-staff.dto.js';
import { UpdateStaffDto } from './dto/update-staff.dto.js';
import { GetStaffDto } from './dto/get-staff.dto.js';

@Injectable()
export class StaffService {
  constructor(
    private readonly staffRepository: StaffRepository,
  ) {}

  private async getBusinessId(userId: string) {
    const businessId =
      await this.staffRepository.findBusinessIdByUserId(userId);

    if (!businessId) {
      throw new NotFoundException('Business not found');
    }

    return businessId;
  }

  private async validateProfession(
    professionId: number | undefined | null,
    businessId: number,
  ) {
    if (professionId == null) return;

    const profession =
      await this.staffRepository.findProfession(
        professionId,
        businessId,
      );

    if (!profession) {
      throw new BadRequestException(
        'Invalid profession selected',
      );
    }
  }

  private async validateServices(
    serviceIds: number[],
    businessId: number,
  ) {
    if (serviceIds.length === 0) return;

    const services = await this.staffRepository.findServices(
      serviceIds,
      businessId,
    );

    if (services.length !== serviceIds.length) {
      throw new BadRequestException(
        'One or more services are invalid or inactive',
      );
    }
  }

  async create(userId: string, data: CreateStaffDto) {
    const businessId = await this.getBusinessId(userId);

    await this.validateProfession(
      data.professionId,
      businessId,
    );

    const serviceIds = data.serviceIds ?? [];

    await this.validateServices(serviceIds, businessId);

    const { serviceIds: _serviceIds, ...staffData } = data;

    return this.staffRepository.createStaffWithServices(
      {
        ...staffData,
        businessId,
        professionId: data.professionId ?? null,
        isActive: data.isActive ?? true,
      },
      serviceIds,
    );
  }

  async findAll(userId: string, query: GetStaffDto) {
  const businessId = await this.getBusinessId(userId);

  const page = query.page ?? 1;
  const limit = query.limit ?? 10;

  const where: any = {};

  if (query.search?.trim()) {
    where.OR = [
      {
        name: {
          contains: query.search.trim(),
          mode: 'insensitive',
        },
      },
      {
        email: {
          contains: query.search.trim(),
          mode: 'insensitive',
        },
      },
      {
        phone: {
          contains: query.search.trim(),
        },
      },
    ];
  }

  if (query.isActive !== undefined) {
    where.isActive = query.isActive;
  }

  if (query.professionId !== undefined) {
    where.professionId = query.professionId;
  }

  const serviceFilter = query.serviceId
    ? {
        staffServices: {
          some: {
            serviceId: query.serviceId,
          },
        },
      }
    : {};

  const finalWhere = {
    ...where,
    ...serviceFilter,
  };

  const [data, total] = await Promise.all([
    this.staffRepository.findAll(
      businessId,
      finalWhere,
      (page - 1) * limit,
      limit,
    ),
    this.staffRepository.count(
      businessId,
      finalWhere,
    ),
  ]);

  return {
    data,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}

  async findOne(userId: string, staffId: number) {
    const businessId = await this.getBusinessId(userId);

    const staff = await this.staffRepository.findById(
      staffId,
      businessId,
    );

    if (!staff) {
      throw new NotFoundException('Staff not found');
    }

    return staff;
  }

  async update(
    userId: string,
    staffId: number,
    data: UpdateStaffDto,
  ) {
    const businessId = await this.getBusinessId(userId);

    await this.findOne(userId, staffId);

    if (data.professionId !== undefined) {
      await this.validateProfession(
        data.professionId,
        businessId,
      );
    }

    const updated = await this.staffRepository.updateStaff(
      staffId,
      businessId,
      {
        ...data,
      },
    );

    if (updated.count !== 1) {
      throw new NotFoundException('Staff not found');
    }

    return this.findOne(userId, staffId);
  }

  async updateStatus(
    userId: string,
    staffId: number,
    isActive: boolean,
  ) {
    const businessId = await this.getBusinessId(userId);

    const updated = await this.staffRepository.updateStatus(
      staffId,
      businessId,
      isActive,
    );

    if (updated.count !== 1) {
      throw new NotFoundException('Staff not found');
    }

    return this.findOne(userId, staffId);
  }

  async assignServices(
    userId: string,
    staffId: number,
    serviceIds: number[],
  ) {
    const businessId = await this.getBusinessId(userId);

    await this.findOne(userId, staffId);

    await this.validateServices(serviceIds, businessId);

    return this.staffRepository.replaceStaffServices(
      staffId,
      serviceIds,
    );
  }

  async remove(userId: string, staffId: number) {
    const businessId = await this.getBusinessId(userId);

    const deleted = await this.staffRepository.deactivateStaff(
      staffId,
      businessId,
    );

    if (deleted.count !== 1) {
      throw new NotFoundException('Staff not found');
    }

    return {
      message: 'Staff deactivated successfully',
    };
  }
}