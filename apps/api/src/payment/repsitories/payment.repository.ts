
import { Injectable } from '@nestjs/common';

import { PrismaService } from '../../prisma/prisma.service.js';
import { PaymentStatus } from '../../generated/prisma/client.js';

interface CreatePaymentData {
  businessId: number;
  subscriptionId: string;
  amount: string;
  currency: string;
  razorpayOrderId: string;
}

interface UpdatePaymentData {
  status: PaymentStatus;
  razorpayPaymentId?: string;
  paymentMethod?: string;
  failureReason?: string;
  paidAt?: Date;
}

@Injectable()
export class PaymentRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createPayment(data: CreatePaymentData) {
    return this.prisma.payment.create({
      data: {
        businessId: data.businessId,
        subscriptionId: data.subscriptionId,
        amount: data.amount,
        currency: data.currency,
        razorpayOrderId: data.razorpayOrderId,
        status: PaymentStatus.PENDING,
      },
    });
  }

  async findByOrderId(razorpayOrderId: string) {
    return this.prisma.payment.findUnique({
      where: {
        razorpayOrderId,
      },
    });
  }

  async findByPaymentId(razorpayPaymentId: string) {
    return this.prisma.payment.findUnique({
      where: {
        razorpayPaymentId,
      },
    });
  }

  async updatePayment(
    razorpayOrderId: string,
    data: UpdatePaymentData,
  ) {
    return this.prisma.payment.update({
      where: {
        razorpayOrderId,
      },
      data: {
        status: data.status,
        razorpayPaymentId: data.razorpayPaymentId,
        paymentMethod: data.paymentMethod,
        failureReason: data.failureReason,
        paidAt: data.paidAt,
      },
    });
  }


async findRenewalDetails(userId: string) {
  const membership = await this.prisma.businessMember.findFirst({
    where: {
      userId,
      role: 'OWNER',
    },
    include: {
      business: {
        include: {
          subscriptions: {
            orderBy: {
              createdAt: 'desc',
            },
            take: 1,
            include: {
              plan: true,
            },
          },
        },
      },
    },
  });

  if (!membership) {
    return null;
  }

  const subscription = membership.business.subscriptions[0];

  if (!subscription) {
    return null;
  }

  return {
    business: membership.business,
    subscription,
    plan: subscription.plan,
  };
}


async findPaymentForVerification(
  razorpayOrderId: string,
  userId: string,
) {
  return this.prisma.payment.findFirst({
    where: {
      razorpayOrderId,
      business: {
        members: {
          some: {
            userId,
            role: 'OWNER',
          },
        },
      },
    },
  });
}



async processCapturedPayment(data: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  paymentMethod?: string;
  amount: number;
  currency: string;
}) {
  return this.prisma.$transaction(async (tx) => {
    const payment = await tx.payment.findUnique({
      where: {
        razorpayOrderId: data.razorpayOrderId,
      },
      include: {
        subscription: {
          include: {
            plan: true,
          },
        },
      },
    });

    if (!payment) {
      return { processed: false, reason: 'PAYMENT_NOT_FOUND' };
    }

    if (payment.status === PaymentStatus.SUCCESS) {
      return { processed: true, alreadyProcessed: true };
    }

    if (payment.status !== PaymentStatus.PENDING) {
      return { processed: false, reason: 'INVALID_PAYMENT_STATUS' };
    }

    const expectedAmount = payment.amount.mul(100).toNumber();

    if (
      expectedAmount !== data.amount ||
      payment.currency !== data.currency
    ) {
      return { processed: false, reason: 'AMOUNT_MISMATCH' };
    }

    const claimed = await tx.payment.updateMany({
      where: {
        id: payment.id,
        status: PaymentStatus.PENDING,
      },
      data: {
        status: PaymentStatus.SUCCESS,
        razorpayPaymentId: data.razorpayPaymentId,
        paymentMethod: data.paymentMethod,
        paidAt: new Date(),
      },
    });

    if (claimed.count !== 1) {
      return { processed: true, alreadyProcessed: true };
    }

    const now = new Date();
    const currentEnd = payment.subscription.currentPeriodEnd;

    const periodStart =
      currentEnd && currentEnd > now ? currentEnd : now;

    const periodEnd = addBillingPeriod(
      periodStart,
      payment.subscription.plan.billingInterval,
    );

    await tx.subscription.update({
      where: {
        id: payment.subscriptionId,
      },
      data: {
        status: 'ACTIVE',
        currentPeriodStart: periodStart,
        currentPeriodEnd: periodEnd,
        cancelledAt: null,
        endedAt: null,
      },
    });

    return {
      processed: true,
      alreadyProcessed: false,
    };
  });
}


async findPaymentStatus(
  razorpayOrderId: string,
  userId: string,
) {
  return this.prisma.payment.findFirst({
    where: {
      razorpayOrderId,
      business: {
        members: {
          some: {
            userId,
            role: 'OWNER',
          },
        },
      },
    },
    select: {
      id: true,
      status: true,
      amount: true,
      currency: true,
      paidAt: true,
      razorpayOrderId: true,
    },
  });
}



}


function addBillingPeriod(date: Date, interval: 'MONTHLY' | 'YEARLY') {
  const result = new Date(date);
  const originalDay = result.getUTCDate();

  if (interval === 'MONTHLY') {
    result.setUTCDate(1);
    result.setUTCMonth(result.getUTCMonth() + 1);
  } else {
    result.setUTCDate(1);
    result.setUTCFullYear(result.getUTCFullYear() + 1);
  }

  const lastDay = new Date(
    Date.UTC(
      result.getUTCFullYear(),
      result.getUTCMonth() + 1,
      0,
    ),
  ).getUTCDate();

  result.setUTCDate(Math.min(originalDay, lastDay));

  return result;
}

