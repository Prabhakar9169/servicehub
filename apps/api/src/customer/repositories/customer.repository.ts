
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';

@Injectable()
export class CustomerRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findBusinessByUserId(userId: string) {
    return this.prisma.businessMember.findFirst({
      where: {
        userId,
        role: 'OWNER',
      },
      select: {
        businessId: true,
      },
    });
  }

  async findByPhone(businessId: number, phone: string) {
    return this.prisma.customer.findUnique({
      where: {
        businessId_phone: {
          businessId,
          phone,
        },
      },
    });
  }

  async create(data: {
    businessId: number;
    name: string;
    phone: string;
    email?: string;
    notes?: string;
  }) {
    return this.prisma.customer.create({
      data,
      include: {
        _count: {
          select: {
            bookings: true,
          },
        },
      },
    });
  }

  async findAll(
    businessId: number,
    where: Prisma.CustomerWhereInput,
    skip: number,
    take: number,
  ) {
    return this.prisma.customer.findMany({
      where: {
        businessId,
        ...where,
      },
      include: {
        _count: {
          select: {
            bookings: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      skip,
      take,
    });
  }

  async count(
    businessId: number,
    where: Prisma.CustomerWhereInput,
  ) {
    return this.prisma.customer.count({
      where: {
        businessId,
        ...where,
      },
    });
  }

  async findById(businessId: number, id: number) {
    return this.prisma.customer.findFirst({
      where: {
        id,
        businessId,
      },
      include: {
        bookings: {
          include: {
            service: true,
            staff: true,
          },
          orderBy: {
            startsAt: 'desc',
          },
        },
        _count: {
          select: {
            bookings: true,
          },
        },
      },
    });
  }

  async update(
    businessId: number,
    id: number,
    data: Prisma.CustomerUpdateInput,
  ) {
    return this.prisma.customer.update({
      where: {
        id,
        businessId,
      },
      data,
      include: {
        _count: {
          select: {
            bookings: true,
          },
        },
      },
    });
  }

  async delete(businessId: number, id: number) {
    return this.prisma.customer.delete({
      where: {
        id,
        businessId,
      },
    });
  }

  async countBookings(businessId: number, customerId: number) {
    return this.prisma.booking.count({
      where: {
        businessId,
        customerId,
      },
    });
  }

  async findByPhoneOrEmail(
  businessId: number,
  phone?: string,
  email?: string,
) {
  const conditions: Prisma.CustomerWhereInput[] = [];

  if (phone) {
    conditions.push({ phone });
  }

  if (email) {
    conditions.push({
      email: {
        equals: email,
        mode: 'insensitive',
      },
    });
  }

  if (conditions.length === 0) {
    return [];
  }

  return this.prisma.customer.findMany({
    where: {
      businessId,
      OR: conditions,
    },
    select: {
      id: true,
      name: true,
      phone: true,
      email: true,
      notes: true,
      _count: {
        select: {
          bookings: true,
        },
      },
    },
  });
}
}
