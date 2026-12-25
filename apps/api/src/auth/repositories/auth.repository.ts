import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { EmailAlreadyExistsError } from '../errors/email-already-exists.error.js';
import { Prisma } from '../../generated/prisma/client.js';
import { createHash } from 'node:crypto';

@Injectable()
export class AuthRepository {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  private readonly authUserSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  platformRole: true,
  isActive: true,
  isEmailVerified: true,
  hasUsedFreeTrial: true,
  passwordHash: true,

  businesses: {
    select: {
      id: true,
      role: true,
      business: {
        select: {
          id: true,
          name: true,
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
  },
} satisfies Prisma.UserSelect;

  async createRefreshToken(
  userId: string,
  refreshToken: string,
  expiresAt: Date,
) {
  const tokenHash = createHash('sha256')
    .update(refreshToken)
    .digest('hex');

  return this.prisma.refreshToken.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
    },
  });
}

async findRefreshToken(refreshToken: string) {
  const tokenHash = createHash('sha256')
    .update(refreshToken)
    .digest('hex');

  return this.prisma.refreshToken.findUnique({
    where: {
      tokenHash,
    },
  });
}

async revokeRefreshToken(tokenId: string) {
  return this.prisma.refreshToken.updateMany({
    where: {
      id: tokenId,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
}

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: {
        email,
       
      },
      select: this.authUserSelect,
    });
  }


async createUser(data: {
  name: string;
  email: string;
  passwordHash: string;
  phone?: string;
}) {
  try {
    return await this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: data.passwordHash,
        phone: data.phone,
        isEmailVerified: false,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isEmailVerified: true,
        createdAt: true,
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      const target = error.meta?.target;

      const fields = Array.isArray(target)
        ? target.join(' ').toLowerCase()
        : String(target ?? '').toLowerCase();

      if (fields.includes('email')) {
        throw new ConflictException(
          'This email is already registered.',
        );
      }

      if (fields.includes('phone')) {
        throw new ConflictException(
          'This phone number is already in use.',
        );
      }

      throw new ConflictException(
        'An account with these details already exists.',
      );
    }

    throw error;
  }
}


async rotateRefreshToken(
  oldTokenId: string,
  userId: string,
  newRefreshToken: string,
  expiresAt: Date,
) {
  const tokenHash = createHash('sha256')
    .update(newRefreshToken)
    .digest('hex');

  return this.prisma.$transaction(async (tx) => {
    const revokedToken = await tx.refreshToken.updateMany({
      where: {
        id: oldTokenId,
        userId,
        revokedAt: null,
        expiresAt: {
          gt: new Date(),
        },
      },
      data: {
        revokedAt: new Date(),
      },
    });

    if (revokedToken.count !== 1) {
      return false;
    }

    await tx.refreshToken.create({
      data: {
        userId,
        tokenHash,
        expiresAt,
      },
    });

    return true;
  });
}

async createSignupOtp(
  userId: string,
  codeHash: string,
  expiresAt: Date,
) {
  return this.prisma.$transaction(async (tx) => {
    // Previous unverified signup OTPs invalidate
    await tx.otpVerification.deleteMany({
      where: {
        userId,
        purpose: 'SIGNUP',
        verifiedAt: null,
      },
    });

    // Create new OTP
    return tx.otpVerification.create({
      data: {
        userId,
        purpose: 'SIGNUP',
        codeHash,
        expiresAt,
      },
    });
  });
}

async findActiveSignupOtp(userId: string) {
  return this.prisma.otpVerification.findFirst({
    where: {
      userId,
      purpose: 'SIGNUP',
      verifiedAt: null,
      expiresAt: {
        gt: new Date(),
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

async incrementOtpAttempts(otpId: number) {
  return this.prisma.otpVerification.update({
    where: {
      id: otpId,
    },
    data: {
      attempts: {
        increment: 1,
      },
    },
  });
}

async verifySignupOtp(otpId: number, userId: string) {
  return this.prisma.$transaction(async (tx) => {
    const otp = await tx.otpVerification.updateMany({
      where: {
        id: otpId,
        userId,
        purpose: 'SIGNUP',
        verifiedAt: null,
        expiresAt: {
          gt: new Date(),
        },
        attempts: {
          lt: 5,
        },
      },
      data: {
        verifiedAt: new Date(),
      },
    });

    if (otp.count !== 1) {
      return false;
    }

    await tx.user.update({
      where: {
        id: userId,
      },
      data: {
        isEmailVerified: true,
      },
    });

    return true;
  });
}


async findUserById(userId: string) {
  return this.prisma.user.findUnique({
    where: {
      id: userId,
    },
     select: {
      ...this.authUserSelect,
      passwordHash: false,
    },
  });
}


}