
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';

@Injectable()
export class ServicesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findOwnerBusiness(userId: string) {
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

  async create(businessId: number, data: Prisma.ServiceCreateWithoutBusinessInput) {
    return this.prisma.service.create({
      data: {
        ...data,
        business: {
          connect: { id: businessId },
        },
      },
    });
  }

  async findAll(businessId: number) {
    return this.prisma.service.findMany({
      where: { businessId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(businessId: number, serviceId: number) {
    return this.prisma.service.findFirst({
      where: {
        id: serviceId,
        businessId,
      },
    });
  }

  async update(
    businessId: number,
    serviceId: number,
    data: Prisma.ServiceUpdateInput,
  ) {
    const result = await this.prisma.service.updateMany({
      where: {
        id: serviceId,
        businessId,
      },
      data: data as Prisma.ServiceUpdateManyMutationInput,
    });

    if (result.count === 0) return null;

    return this.findOne(businessId, serviceId);
  }

  async delete(businessId: number, serviceId: number) {
    const result = await this.prisma.service.deleteMany({
      where: {
        id: serviceId,
        businessId,
      },
    });

    return result.count > 0;
  }
}
