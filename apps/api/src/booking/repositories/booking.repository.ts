
import { Injectable } from '@nestjs/common';
import { PrismaService } from './../../prisma/prisma.service.js';
import { Prisma, BookingStatus } from '../../generated/prisma/client.js';

@Injectable()
export class BookingRepository {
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

  async findService(businessId: number, serviceId: number) {
    return this.prisma.service.findFirst({
      where: {
        id: serviceId,
        businessId,
        isActive: true,
      },
    });
  }

  async findStaff(businessId: number, staffId: number) {
    return this.prisma.staff.findFirst({
      where: {
        id: staffId,
        businessId,
        isActive: true,
      },
    });
  }

  async findOverlappingBooking(
    businessId: number,
    startsAt: Date,
    endsAt: Date,
    staffId?: number,
    excludeBookingId?: number,
  ) {
    if (!staffId) return null;

    return this.prisma.booking.findFirst({
      where: {
        businessId,
        staffId,
        ...(excludeBookingId ? { id: { not: excludeBookingId } } : {}),
        status: {
          in: [BookingStatus.PENDING, BookingStatus.CONFIRMED],
        },
        startsAt: { lt: endsAt },
        endsAt: { gt: startsAt },
      },
    });
  }

  async createBooking(data: {
    businessId: number;
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    serviceId: number;
    staffId?: number;
    startsAt: Date;
    endsAt: Date;
    notes?: string;
    serviceName: string;
    servicePrice: Prisma.Decimal;
    durationValue: number;
    durationUnit: any;
  }) {
    return this.prisma.$transaction(async (tx) => {
      const customer = await tx.customer.upsert({
        where: {
          businessId_phone: {
            businessId: data.businessId,
            phone: data.customerPhone,
          },
        },
        update: {
          name: data.customerName,
          ...(data.customerEmail !== undefined
            ? { email: data.customerEmail }
            : {}),
        },
        create: {
          businessId: data.businessId,
          name: data.customerName,
          phone: data.customerPhone,
          email: data.customerEmail,
        },
      });

      return tx.booking.create({
        data: {
          businessId: data.businessId,
          customerId: customer.id,
          serviceId: data.serviceId,
          staffId: data.staffId,
          startsAt: data.startsAt,
          endsAt: data.endsAt,
          notes: data.notes,
          serviceName: data.serviceName,
          servicePrice: data.servicePrice,
          durationValue: data.durationValue,
          durationUnit: data.durationUnit,
        },
        include: {
          customer: true,
          service: true,
          staff: true,
        },
      });
    });
  }

  async findAll(
    businessId: number,
    where: Prisma.BookingWhereInput,
    skip: number,
    take: number,
  ) {
    return this.prisma.booking.findMany({
      where: {
        businessId,
        ...where,
      },
      include: {
        customer: true,
        service: true,
        staff: true,
      },
      orderBy: {
        startsAt: 'desc',
      },
      skip,
      take,
    });
  }

  async count(businessId: number, where: Prisma.BookingWhereInput) {
    return this.prisma.booking.count({
      where: {
        businessId,
        ...where,
      },
    });
  }

  async findById(businessId: number, id: number) {
    return this.prisma.booking.findFirst({
      where: { id, businessId },
      include: {
        customer: true,
        service: true,
        staff: true,
      },
    });
  }

  async updateBooking(
    businessId: number,
    id: number,
    data: Prisma.BookingUpdateInput,
  ) {
    return this.prisma.booking.update({
      where: {
        id,
        businessId,
      },
      data,
      include: {
        customer: true,
        service: true,
        staff: true,
      },
    });
  }

  async updateStatus(
    businessId: number,
    id: number,
    status: BookingStatus,
  ) {
    return this.prisma.booking.update({
      where: { id, businessId },
      data: { status },
      include: {
        customer: true,
        service: true,
        staff: true,
      },
    });
  }

  async findStaffForService(
  businessId: number,
  staffId: number,
  serviceId: number,
) {
  return this.prisma.staff.findFirst({
    where: {
      id: staffId,
      businessId,
      isActive: true,
      staffServices: {
        some: {
          serviceId,
        },
      },
    },
  });
}
}
