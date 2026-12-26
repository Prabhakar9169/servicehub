
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class BusinessRepository {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  async findBusinessesByUserId(userId: string) {
    return this.prisma.businessMember.findMany({
      where: {
        userId,
      },
      select: {
        id: true,
        role: true,

        business: {
          select: {
            id: true,
            name: true,
            slug: true,
            status: true,
            currency: true,
            timezone: true,
            createdAt: true,
            description:true,
            email:true,
            phone:true,
            website:true,
            country:true,
            state:true,
            city:true,
            gstNumber:true,
            postalCode:true,


            subscriptions: {
              orderBy: {
                createdAt: 'desc',
              },
              take: 1,
              select: {
                id: true,
                status: true,
                startsAt: true,
                currentPeriodStart: true,
                currentPeriodEnd: true,
                trialEndsAt: true,
                cancelledAt: true,
                endedAt: true,

                plan: {
                  select: {
                    id: true,
                    name: true,
                    code: true,
                    billingInterval: true,
                    price: true,
                    currency: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findBusinessDetailsByUserId(
    userId: string,
    businessId: number,
  ) {
    return this.prisma.businessMember.findFirst({
      where: {
        userId,
        businessId,
      },
      select: {
        role: true,
        business: {
          select: {
            id: true,
            name: true,
            slug: true,
            description: true,
            email: true,
            phone: true,
            website: true,
            status: true,
            currency: true,
            timezone: true,
            createdAt: true,
            updatedAt: true,

            subscriptions: {
              orderBy: {
                createdAt: 'desc',
              },
              take: 1,
              select: {
                id: true,
                status: true,
                startsAt: true,
                trialEndsAt: true,
                currentPeriodStart: true,
                currentPeriodEnd: true,
                plan: {
                  select: {
                    id: true,
                    name: true,
                    code: true,
                    price: true,
                    currency: true,
                    billingInterval: true,
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  async getDashboardOverview(userId: string) {
    return this.prisma.businessMember.findFirst({
      where: {
        userId,
        role: 'OWNER',
      },
      select: {
        business: {
          select: {
            name: true,
            description: true,
            _count: {
              select: {
                customers: true,
                bookings: true,
                professions: true,
                services: true,
                staff: true,
              },
            },
          },
        },
      },
    });
  }

  async updateBusiness(
    userId: string,
    businessId: number,
    data: {
      name?: string;
      description?: string;
      email?: string;
      phone?: string;
      website?: string;
      gstNumber?: string;
      country?: string;
      state?: string;
      city?: string;
      postalCode?: string;
    },
  ) {
    // Verify OWNER membership
    const membership = await this.prisma.businessMember.findFirst({
      where: {
        userId,
        businessId,
        role: 'OWNER',
      },
      select: {
        id: true,
      },
    });

    if (!membership) {
      return null;
    }

    return this.prisma.business.update({
      where: {
        id: businessId,
      },
      data,
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        email: true,
        phone: true,
        website: true,
        gstNumber: true,
        country: true,
        state: true,
        city: true,
        postalCode: true,
        status: true,
        currency: true,
        timezone: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }
}
