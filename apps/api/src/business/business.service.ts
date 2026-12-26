
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { BusinessRepository } from './repositories/business.repository.js';
import { UpdateBusinessDto } from './dto/update-business.dto.js';

@Injectable()
export class BusinessService {
  constructor(
    private readonly businessRepository: BusinessRepository,
  ) {}

  async getUserBusinesses(userId: string) {
    const memberships =
      await this.businessRepository.findBusinessesByUserId(userId);

    return memberships.map((membership) => ({
      id: membership.id,
      role: membership.role,
      business: membership.business,
    }));
  }

  async getDashboardOverview(userId: string) {
    const membership =
      await this.businessRepository.getDashboardOverview(userId);

    if (!membership) {
      throw new NotFoundException('Business not found');
    }

    const counts = membership.business._count;

    return {
      totalStaff: counts.staff,
      totalCustomers: counts.customers,
      totalBookings: counts.bookings,
      totalProfessions: counts.professions,
      totalServices: counts.services,
      name: membership.business.name,
      description: membership.business.description,
    };
  }

  async updateBusiness(
    userId: string,
    businessId: number,
    updateBusinessDto: UpdateBusinessDto,
  ) {
    const business = await this.businessRepository.updateBusiness(
      userId,
      businessId,
      updateBusinessDto,
    );

    if (!business) {
      throw new NotFoundException('Business not found');
    }

    return {
      message: 'Business details updated successfully',
      business,
    };
  }
}
