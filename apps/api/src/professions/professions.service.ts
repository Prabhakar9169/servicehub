
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { ProfessionsRepository } from './repositories/professions.repository.js';
import { CreateProfessionDto } from './dto/create-profession.dto.js';
import { UpdateProfessionDto } from './dto/update-profession.dto.js';
import { GetProfessionsQueryDto } from './dto/get-professions-query.dto.js';

@Injectable()
export class ProfessionsService {
  constructor(
    private readonly professionsRepository: ProfessionsRepository,
  ) {}

  private async getBusinessId(userId: string) {
    const membership =
      await this.professionsRepository.findOwnerBusiness(userId);

    if (!membership) {
      throw new NotFoundException('Business not found');
    }

    return membership.businessId;
  }

  async create(userId: string, dto: CreateProfessionDto) {
    const businessId = await this.getBusinessId(userId);
    const name = dto.name.trim();

    const existing = await this.professionsRepository.findByName(
      businessId,
      name,
    );

    if (existing) {
      throw new ConflictException(
        'Profession with this name already exists',
      );
    }

    return this.professionsRepository.create(businessId, {
      name,
      isActive: dto.isActive ?? true,
    });
  }

  async findAll(
    userId: string,
    query: GetProfessionsQueryDto,
  ) {
    const businessId = await this.getBusinessId(userId);

    let isActive: boolean | undefined;

    if (query.status === 'ACTIVE') {
      isActive = true;
    } else if (query.status === 'INACTIVE') {
      isActive = false;
    }

    return this.professionsRepository.findAll(
      businessId,
      isActive,
    );
  }

  async findOne(userId: string, professionId: number) {
    const businessId = await this.getBusinessId(userId);

    const profession = await this.professionsRepository.findOne(
      businessId,
      professionId,
    );

    if (!profession) {
      throw new NotFoundException('Profession not found');
    }

    return profession;
  }

  async update(
    userId: string,
    professionId: number,
    dto: UpdateProfessionDto,
  ) {
    const businessId = await this.getBusinessId(userId);

    const existing = await this.professionsRepository.findOne(
      businessId,
      professionId,
    );

    if (!existing) {
      throw new NotFoundException('Profession not found');
    }

    if (dto.name !== undefined) {
      const name = dto.name.trim();

      if (!name) {
        throw new BadRequestException(
          'Profession name cannot be empty',
        );
      }

      const duplicate = await this.professionsRepository.findByName(
        businessId,
        name,
      );

      if (duplicate && duplicate.id !== professionId) {
        throw new ConflictException(
          'Profession with this name already exists',
        );
      }
    }

    const data: {
      name?: string;
      isActive?: boolean;
    } = {};

    if (dto.name !== undefined) {
      data.name = dto.name.trim();
    }

    if (dto.isActive !== undefined) {
      data.isActive = dto.isActive;
    }

    const updated = await this.professionsRepository.update(
      businessId,
      professionId,
      data,
    );

    if (!updated) {
      throw new NotFoundException('Profession not found');
    }

    return updated;
  }

  async delete(userId: string, professionId: number) {
    const businessId = await this.getBusinessId(userId);

    const profession = await this.professionsRepository.findOne(
      businessId,
      professionId,
    );

    if (!profession) {
      throw new NotFoundException('Profession not found');
    }

    if (profession._count.staff > 0) {
      throw new ConflictException(
        'Cannot delete profession because staff members are assigned to it. Deactivate it instead.',
      );
    }

    const deleted = await this.professionsRepository.delete(
      businessId,
      professionId,
    );

    if (!deleted) {
      throw new NotFoundException('Profession not found');
    }

    return {
      message: 'Profession deleted successfully',
    };
  }
}
