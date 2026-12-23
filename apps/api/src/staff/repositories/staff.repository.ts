import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';

@Injectable()
export class StaffRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findBusinessIdByUserId(userId: string) {
    const membership = await this.prisma.businessMember.findFirst({
      where: {
        userId,
        role: 'OWNER',
      },
      select: {
        businessId: true,
      },
    });

    return membership?.businessId ?? null;
  }

  async findProfession(professionId: number, businessId: number) {
    return this.prisma.profession.findFirst({
      where: {
        id: professionId,
        businessId,
      },
    });
  }

  async findServices(serviceIds: number[], businessId: number) {
    return this.prisma.service.findMany({
      where: {
        id: { in: serviceIds },
        businessId,
        isActive: true,
      },
      select: {
        id: true,
      },
    });
  }

  async createStaff(data: Prisma.StaffUncheckedCreateInput) {
    return this.prisma.staff.create({
      data,
      include: {
        profession: true,
        staffServices: {
          include: {
            service: true,
          },
        },
      },
    });
  }

  async createStaffWithServices(
    data: Prisma.StaffUncheckedCreateInput,
    serviceIds: number[],
  ) {
    return this.prisma.$transaction(async (tx) => {
      const staff = await tx.staff.create({
        data,
      });

      if (serviceIds.length > 0) {
        await tx.staffService.createMany({
          data: serviceIds.map((serviceId) => ({
            staffId: staff.id,
            serviceId,
          })),
        });
      }

      return tx.staff.findUnique({
        where: { id: staff.id },
        include: {
          profession: true,
          staffServices: {
            include: {
              service: true,
            },
          },
        },
      });
    });
  }

  async findAll(
    businessId: number,
    where: Prisma.StaffWhereInput,
    skip: number,
    take: number,
  ) {
    return this.prisma.staff.findMany({
      where: {
        businessId,
        ...where,
        
      },
      include: {
        profession: true,
        staffServices: {
          include: {
            service: true,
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
    where: Prisma.StaffWhereInput,
  ) {
    return this.prisma.staff.count({
      where: {
        businessId,
        ...where,
      },
    });
  }

  async findById(id: number, businessId: number) {
    return this.prisma.staff.findFirst({
      where: {
        id,
        businessId,
      },
      include: {
        profession: true,
        staffServices: {
          include: {
            service: true,
          },
        },
      },
    });
  }

  async updateStaff(
    id: number,
    businessId: number,
    data: Prisma.StaffUpdateInput,
  ) {
    return this.prisma.staff.updateMany({
      where: {
        id,
        businessId,
      },
      data,
    });
  }

  async updateStatus(
    id: number,
    businessId: number,
    isActive: boolean,
  ) {
    return this.prisma.staff.updateMany({
      where: {
        id,
        businessId,
      },
      data: {
        isActive,
      },
    });
  }

  async replaceStaffServices(
    staffId: number,
    serviceIds: number[],
  ) {
    return this.prisma.$transaction(async (tx) => {
      await tx.staffService.deleteMany({
        where: {
          staffId,
        },
      });

      if (serviceIds.length > 0) {
        await tx.staffService.createMany({
          data: serviceIds.map((serviceId) => ({
            staffId,
            serviceId,
          })),
        });
      }

      return tx.staff.findUnique({
        where: {
          id: staffId,
        },
        include: {
          profession: true,
          staffServices: {
            include: {
              service: true,
            },
          },
        },
      });
    });
  }

  async deactivateStaff(id: number, businessId: number) {
    return this.prisma.staff.updateMany({
      where: {
        id,
        businessId,
      },
      data: {
        isActive: false,
      },
    });
  }
}