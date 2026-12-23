
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { CustomerRepository } from './repositories/customer.repository.js';
import { CreateCustomerDto } from './dto/create-customer.dto.js';
import { UpdateCustomerDto } from './dto/update-customer.dto.js';
import { GetCustomersDto } from './dto/get-customers.dto.js';

@Injectable()
export class CustomerService {
  constructor(
    private readonly customerRepository: CustomerRepository,
  ) {}

  private async getBusinessId(userId: string) {
    const membership =
      await this.customerRepository.findBusinessByUserId(userId);

    if (!membership) {
      throw new NotFoundException('Business not found');
    }

    return membership.businessId;
  }

  async create(userId: string, dto: CreateCustomerDto) {
    const businessId = await this.getBusinessId(userId);

    const existing = await this.customerRepository.findByPhone(
      businessId,
      dto.phone,
    );

    if (existing) {
      throw new ConflictException(
        'Customer with this phone number already exists',
      );
    }

    try {
      return await this.customerRepository.create({
        businessId,
        name: dto.name,
        phone: dto.phone,
        email: dto.email,
        notes: dto.notes,
      });
    } catch (error) {
      if (
        error instanceof Error &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Customer with this phone number already exists',
        );
      }

      throw error;
    }
  }

  async findAll(userId: string, dto: GetCustomersDto) {
    const businessId = await this.getBusinessId(userId);

    const where: any = {};

    if (dto.search) {
      where.OR = [
        {
          name: {
            contains: dto.search,
            mode: 'insensitive',
          },
        },
        {
          phone: {
            contains: dto.search,
          },
        },
        {
          email: {
            contains: dto.search,
            mode: 'insensitive',
          },
        },
      ];
    }

    const page = dto.page ?? 1;
    const limit = dto.limit ?? 10;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.customerRepository.findAll(
        businessId,
        where,
        skip,
        limit,
      ),
      this.customerRepository.count(businessId, where),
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

  async findOne(userId: string, id: number) {
    const businessId = await this.getBusinessId(userId);

    const customer = await this.customerRepository.findById(
      businessId,
      id,
    );

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    return customer;
  }

  async update(
    userId: string,
    id: number,
    dto: UpdateCustomerDto,
  ) {
    const businessId = await this.getBusinessId(userId);

    const existing = await this.findOne(userId, id);

    if (dto.phone && dto.phone !== existing.phone) {
      const duplicate = await this.customerRepository.findByPhone(
        businessId,
        dto.phone,
      );

      if (duplicate) {
        throw new ConflictException(
          'Another customer already has this phone number',
        );
      }
    }

    try {
      return await this.customerRepository.update(
        businessId,
        id,
        {
          ...(dto.name !== undefined ? { name: dto.name } : {}),
          ...(dto.phone !== undefined ? { phone: dto.phone } : {}),
          ...(dto.email !== undefined ? { email: dto.email } : {}),
          ...(dto.notes !== undefined ? { notes: dto.notes } : {}),
        },
      );
    } catch (error) {
      if (
        error instanceof Error &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'Customer with this phone number already exists',
        );
      }

      throw error;
    }
  }

  async delete(userId: string, id: number) {
    const businessId = await this.getBusinessId(userId);

    await this.findOne(userId, id);

    const bookingCount =
      await this.customerRepository.countBookings(businessId, id);

    if (bookingCount > 0) {
      throw new BadRequestException(
        'Customer has booking history and cannot be deleted',
      );
    }

    await this.customerRepository.delete(businessId, id);

    return {
      message: 'Customer deleted successfully',
    };
  }

  async lookupByPhone(userId: string, phone: string) {
  const businessId = await this.getBusinessId(userId);

  return this.customerRepository.findByPhone(
    businessId,
    phone,
  );
}

async lookupCustomer(
  userId: string,
  phone?: string,
  email?: string,
) {
  const businessId = await this.getBusinessId(userId);

  const customers =
    await this.customerRepository.findByPhoneOrEmail(
      businessId,
      phone,
      email,
    );

  if (customers.length === 0) {
    return {
      exists: false,
      customer: null,
      conflict: false,
    };
  }

  if (customers.length > 1) {
    return {
      exists: true,
      customer: null,
      conflict: true,
      message:
        'Phone number and email belong to different customers.',
    };
  }

  return {
    exists: true,
    customer: customers[0],
    conflict: false,
  };
}

  
}
