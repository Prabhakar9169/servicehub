
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class PlanRepository {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async findActivePlans() {
    return this.prisma.plan.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        price: 'asc',
      },
    });
  }

  async findActivePlanById(planId: number) {
    return this.prisma.plan.findFirst({
      where: {
        id: planId,
        isActive: true,
      },
    });
  }
}
