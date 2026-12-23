import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';

import { randomInt, createHmac } from 'node:crypto';

import { AuthRepository } from './repositories/auth.repository.js';
import { PasswordService } from './password/password.service.js';
import { SignupDto } from './dto/signup.dto.js';
import { EmailAlreadyExistsError } from './errors/email-already-exists.error.js';
import { TokenService } from './token/token.service.js';
import { LoginDto } from './dto/login.dto.js';
import { EmailService } from '../email/email.service.js';

import { timingSafeEqual } from 'node:crypto';
import { VerifySignupOtpDto } from './dto/verify-signup-otp.dto.js';
import { ResendSignupOtpDto } from './dto/resend-signup-otp.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly passwordService: PasswordService,
    private readonly tokenService: TokenService,
    private readonly emailService: EmailService,
  ) {}

async signup(data: SignupDto) {
  const existingUser = await this.authRepository.findByEmail(data.email);

  if (existingUser) {
    throw new ConflictException('Email already registered');
  }

  const passwordHash = await this.passwordService.hashPassword(
    data.password,
  );

  try {
    const user = await this.authRepository.createUser({
      name: data.name,
      email: data.email,
      passwordHash,
      phone: data.phone,
    });

    // Generate OTP
    const otp = this.generateOtp();

    // Hash OTP
    const codeHash = this.hashOtp(user.id, otp);

    // OTP expiry: 5 minutes
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    // Save OTP in database
    await this.authRepository.createSignupOtp(
      user.id,
      codeHash,
      expiresAt,
    );

    // Send OTP to email
    await this.emailService.sendSignupOtp(user.email, otp);

    return {
      message: 'OTP sent successfully. Please verify your email.',
      userId: user.id,
      email: user.email,
    };
  } catch (error) {
    if (error instanceof EmailAlreadyExistsError) {
      throw new ConflictException(error.message);
    }

    throw error;
  }
}

async resendSignupOtp(data: ResendSignupOtpDto) {
  const user = await this.authRepository.findUserById(data.userId);

  if (!user || !user.isActive) {
    throw new UnauthorizedException('Unable to process OTP request');
  }

  if (user.isEmailVerified) {
    throw new ConflictException('Email is already verified');
  }

  const otp = this.generateOtp();

  const codeHash = this.hashOtp(user.id, otp);

  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await this.authRepository.createSignupOtp(
    user.id,
    codeHash,
    expiresAt,
  );

  await this.emailService.sendSignupOtp(user.email, otp);

  return {
    message: 'A new verification OTP has been sent to your email',
  };
}

async login(data: LoginDto) {
  const user = await this.authRepository.findByEmail(data.email);

  if (!user || !user.isActive) {
  throw new UnauthorizedException('Invalid email or password');
}

if (!user.isEmailVerified) {
  throw new UnauthorizedException(
    'Please verify your email before logging in',
  );
}

  const isPasswordValid =
    await this.passwordService.verifyPassword(
      user.passwordHash,
      data.password,
    );

  if (!isPasswordValid) {
    throw new UnauthorizedException('Invalid email or password');
  }

  const tokens = await this.createSession({
    id: user.id,
    email: user.email,
  });

 return {
  user: {
    id: user.id,
    name: user.name,
    email: user.email,
    platformRole: user.platformRole,
    hasUsedFreeTrial: user.hasUsedFreeTrial,
  },
   businesses: user.businesses.map((member) => ({
      role: member.role,  
      subscription: member.business.subscriptions[0] ?? null,
    })),


  accessToken: tokens.accessToken,
  refreshToken: tokens.refreshToken,
};
}

  private async createSession(user: {
  id: string;
  email: string;
}) {
  const accessToken = await this.tokenService.generateAccessToken(
    user.id,
    user.email,
  );

  const refreshToken = await this.tokenService.generateRefreshToken(
    user.id,
  );

  const expiresAt = this.tokenService.getRefreshTokenExpiry();

  await this.authRepository.createRefreshToken(
    user.id,
    refreshToken,
    expiresAt,
  );

  return {
    accessToken,
    refreshToken,
  };
}

private generateOtp(): string {
  return randomInt(0, 1_000_000)
    .toString()
    .padStart(6, '0');
}

private hashOtp(userId: string, otp: string): string {
  const secret = process.env.OTP_HASH_SECRET;

  if (!secret) {
    throw new Error('OTP_HASH_SECRET is not configured');
  }

  return createHmac('sha256', secret)
    .update(`${userId}:SIGNUP:${otp}`)
    .digest('hex');
}


async refreshSession(refreshToken: string) {
  if (!refreshToken) {
    throw new UnauthorizedException('Invalid refresh token');
  }

  let payload: { sub: string; type: string };

  try {
    payload = await this.tokenService.verifyRefreshToken(
      refreshToken,
    );
  } catch {
    throw new UnauthorizedException('Invalid refresh token');
  }

  if (!payload.sub || payload.type !== 'refresh') {
    throw new UnauthorizedException('Invalid refresh token');
  }

  const storedToken =
    await this.authRepository.findRefreshToken(refreshToken);

  if (
    !storedToken ||
    storedToken.userId !== payload.sub ||
    storedToken.revokedAt ||
    storedToken.expiresAt <= new Date()
  ) {
    throw new UnauthorizedException('Invalid refresh token');
  }

  const user = await this.authRepository.findUserById(
    payload.sub,
  );

  if (!user || !user.isActive) {
    throw new UnauthorizedException('Invalid refresh token');
  }

  const accessToken =
    await this.tokenService.generateAccessToken(
      user.id,
      user.email,
    );

  const newRefreshToken =
    await this.tokenService.generateRefreshToken(user.id);

  const expiresAt =
    this.tokenService.getRefreshTokenExpiry();

  const rotated =
    await this.authRepository.rotateRefreshToken(
      storedToken.id,
      user.id,
      newRefreshToken,
      expiresAt,
    );

  if (!rotated) {
    throw new UnauthorizedException('Invalid refresh token');
  }

  return {
    accessToken,
    refreshToken: newRefreshToken,
  };
}

async logout(refreshToken: string) {
  if (!refreshToken) {
    return;
  }

  let payload: { sub: string; type: string };

  try {
    payload = await this.tokenService.verifyRefreshToken(
      refreshToken,
    );
  } catch {
    return;
  }

  if (!payload.sub || payload.type !== 'refresh') {
    return;
  }

  const storedToken =
    await this.authRepository.findRefreshToken(refreshToken);

  if (
    !storedToken ||
    storedToken.userId !== payload.sub ||
    storedToken.revokedAt
  ) {
    return;
  }

  await this.authRepository.revokeRefreshToken(storedToken.id);
}

async getProfile(userId: string) {
  const user = await this.authRepository.findUserById(userId);

  if (!user) {
    throw new NotFoundException('User not found');
  }

  return {
      id: user.id,
      name: user.name,
      email: user.email,
      platformRole: user.platformRole,
      isActive: user.isActive,
      isEmailVerified: user.isEmailVerified,
      businesses: user.businesses.map((member) => ({
      role: member.role,
      business: {
        id: member.business.id,
        name: member.business.name,
        subscription: member.business.subscriptions[0] ?? null,
      },
    })),
  };
}

async verifySignupOtp(data: VerifySignupOtpDto) {
  const user = await this.authRepository.findUserById(data.userId);

  if (!user || !user.isActive) {
    throw new UnauthorizedException('Invalid or expired OTP');
  }

  const otpRecord = await this.authRepository.findActiveSignupOtp(
    data.userId,
  );

  if (!otpRecord || otpRecord.attempts >= 5) {
    throw new UnauthorizedException('Invalid or expired OTP');
  }

  const enteredCodeHash = this.hashOtp(user.id, data.otp);

  const isOtpValid = timingSafeEqual(
    Buffer.from(enteredCodeHash, 'hex'),
    Buffer.from(otpRecord.codeHash, 'hex'),
  );

  if (!isOtpValid) {
    await this.authRepository.incrementOtpAttempts(otpRecord.id);

    throw new UnauthorizedException('Invalid or expired OTP');
  }

  const isVerified = await this.authRepository.verifySignupOtp(
    otpRecord.id,
    user.id,
  );

  if (!isVerified) {
    throw new UnauthorizedException('Invalid or expired OTP');
  }

  const tokens = await this.createSession({
    id: user.id,
    email: user.email,
  });

  return {
    message: 'Email verified successfully',
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      platformRole: user.platformRole,
    },
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
}
  
}