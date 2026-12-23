
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { BookingRepository } from './repositories/booking.repository.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { UpdateBookingDto } from './dto/update-booking.dto.js';
import { GetBookingsDto } from './dto/get-bookings.dto.js';
import { BookingStatus, Prisma } from '../generated/prisma/client.js';

@Injectable()
export class BookingService {
  constructor(
    private readonly bookingRepository: BookingRepository,
  ) {}

  private async getBusinessId(userId: string) {
    const membership =
      await this.bookingRepository.findBusinessByUserId(userId);

    if (!membership) {
      throw new NotFoundException('Business not found');
    }

    return membership.businessId;
  }

  private calculateEndTime(
    startsAt: Date,
    durationValue: number,
    durationUnit: string,
  ) {
    const durationInMinutes =
      durationUnit === 'HOURS'
        ? durationValue * 60
        : durationValue;

    return new Date(
      startsAt.getTime() + durationInMinutes * 60 * 1000,
    );
  }

  async create(userId: string, dto: CreateBookingDto) {
   const businessId = await this.getBusinessId(userId);



const service = await this.bookingRepository.findService(
  businessId,
  dto.serviceId,
);


    if (!service) {
      throw new NotFoundException('Service not found or inactive');
    }

   if (dto.staffId) {
  const staff =
    await this.bookingRepository.findStaffForService(
      businessId,
      dto.staffId,
      dto.serviceId,
    );

  if (!staff) {
    throw new BadRequestException(
      'Selected staff member is not assigned to this service',
    );
  }
}

    const startsAt = new Date(dto.startsAt);

    if (startsAt <= new Date()) {
      throw new BadRequestException(
        'Booking time must be in the future',
      );
    }

    if (!service.durationValue || !service.durationUnit) {
  throw new BadRequestException(
    'Service duration is not configured',
  );
}

    const endsAt = this.calculateEndTime(
      startsAt,
      service.durationValue,
      service.durationUnit,
    );

    const conflict =
      await this.bookingRepository.findOverlappingBooking(
        businessId,
        startsAt,
        endsAt,
        dto.staffId,
      );

    if (conflict) {
      throw new BadRequestException(
        'Staff already has a booking during this time',
      );
    }

    return this.bookingRepository.createBooking({
      businessId,
      customerName: dto.customerName,
      customerPhone: dto.customerPhone,
      customerEmail: dto.customerEmail,
      serviceId: service.id,
      staffId: dto.staffId,
      startsAt,
      endsAt,
      notes: dto.notes,
      serviceName: service.name,
      servicePrice: new Prisma.Decimal(service.price),
      durationValue: service.durationValue,
      durationUnit: service.durationUnit,
    });
  }

  async findAll(userId: string, dto: GetBookingsDto) {
    const businessId = await this.getBusinessId(userId);

    const where: any = {};

    if (dto.status) {
      where.status = dto.status;
    }

    if (dto.from || dto.to) {
      where.startsAt = {
        ...(dto.from ? { gte: new Date(dto.from) } : {}),
        ...(dto.to ? { lte: new Date(dto.to) } : {}),
      };
    }

    if (dto.search) {
      where.OR = [
        {
          customer: {
            name: { contains: dto.search, mode: 'insensitive' },
          },
        },
        {
          customer: {
            phone: { contains: dto.search },
          },
        },
        {
          serviceName: { contains: dto.search, mode: 'insensitive' },
        },
      ];
    }

    const page = dto.page ?? 1;
    const limit = dto.limit ?? 10;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.bookingRepository.findAll(
        businessId,
        where,
        skip,
        limit,
      ),
      this.bookingRepository.count(businessId, where),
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

    const booking = await this.bookingRepository.findById(
      businessId,
      id,
    );

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    return booking;
  }

  async update(
    userId: string,
    id: number,
    dto: UpdateBookingDto,
  ) {
    const businessId = await this.getBusinessId(userId);
    const existing = await this.findOne(userId, id);

    const serviceId = dto.serviceId ?? existing.serviceId;
    const staffId = dto.staffId ?? existing.staffId ?? undefined;
    const startsAt = dto.startsAt
      ? new Date(dto.startsAt)
      : existing.startsAt;

    const service = await this.bookingRepository.findService(
      businessId,
      serviceId,
    );

    if (!service) {
      throw new NotFoundException('Service not found or inactive');
    }

    if (staffId) {
      const staff = await this.bookingRepository.findStaff(
        businessId,
        staffId,
      );

      if (!staff) {
        throw new NotFoundException('Staff not found or inactive');
      }
    }
    if (!service.durationValue || !service.durationUnit) {
  throw new BadRequestException(
    'Service duration is not configured',
  );
}

    const endsAt = this.calculateEndTime(
      startsAt,
      service.durationValue,
      service.durationUnit,
    );

    const conflict =
      await this.bookingRepository.findOverlappingBooking(
        businessId,
        startsAt,
        endsAt,
        staffId,
        id,
      );

    if (conflict) {
      throw new BadRequestException(
        'Staff already has a booking during this time',
      );
    }

    return this.bookingRepository.updateBooking(businessId, id, {
      service: { connect: { id: serviceId } },
      ...(staffId
        ? { staff: { connect: { id: staffId } } }
        : dto.staffId === undefined
          ? {}
          : { staff: { disconnect: true } }),
      startsAt,
      endsAt,
      serviceName: service.name,
      servicePrice: service.price,
      durationValue: service.durationValue,
      durationUnit: service.durationUnit,
      ...(dto.notes !== undefined ? { notes: dto.notes } : {}),
    });
  }

  async updateStatus(
    userId: string,
    id: number,
    status: BookingStatus,
  ) {
    const businessId = await this.getBusinessId(userId);

    await this.findOne(userId, id);

    return this.bookingRepository.updateStatus(
      businessId,
      id,
      status,
    );
  }

  async cancel(userId: string, id: number) {
    return this.updateStatus(userId, id, BookingStatus.CANCELLED);
  }
}
