
import { Injectable } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class ProfessionsRepository {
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

  async create(
    businessId: number,
    data: Omit<Prisma.ProfessionCreateInput, 'business'>,
  ) {
    return this.prisma.profession.create({
      data: {
        ...data,
        business: {
          connect: { id: businessId },
        },
      },
    });
  }

  async findAll(businessId: number, isActive?: boolean) {
    return this.prisma.profession.findMany({
      where: {
        businessId,
        ...(isActive !== undefined ? { isActive } : {}),
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        _count: {
          select: {
            staff: true,
          },
        },
      },
    });
  }

  async findOne(businessId: number, professionId: number) {
    return this.prisma.profession.findFirst({
      where: {
        id: professionId,
        businessId,
      },
      include: {
        _count: {
          select: {
            staff: true,
          },
        },
      },
    });
  }

  async findByName(businessId: number, name: string) {
    return this.prisma.profession.findFirst({
      where: {
        businessId,
        name: {
          equals: name,
          mode: 'insensitive',
        },
      },
      select: {
        id: true,
      },
    });
  }

  async update(
    businessId: number,
    professionId: number,
    data: Prisma.ProfessionUpdateInput,
  ) {
    const result = await this.prisma.profession.updateMany({
      where: {
        id: professionId,
        businessId,
      },
      data: data as Prisma.ProfessionUpdateManyMutationInput,
    });

    if (result.count === 0) {
      return null;
    }

    return this.findOne(businessId, professionId);
  }

  async delete(businessId: number, professionId: number) {
    const result = await this.prisma.profession.deleteMany({
      where: {
        id: professionId,
        businessId,
      },
    });

    return result.count > 0;
  }
}
