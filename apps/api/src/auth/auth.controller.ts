import {
  Controller,
  Post,
  Body,
  Res,
  Req,
  Get, 
  UseGuards,
  UnauthorizedException,
} from '@nestjs/common';

import type { Response, Request } from 'express';

import { AuthService } from './auth.service.js';
import { SignupDto } from './dto/signup.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { VerifySignupOtpDto } from './dto/verify-signup-otp.dto.js';
import { ResendSignupOtpDto } from './dto/resend-signup-otp.dto.js';


import { JwtAuthGuard } from './guards/jwt-auth.guard.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}


@Post('signup')
signup(@Body() data: SignupDto) {
  return this.authService.signup(data);
}

@Post('resend-signup-otp')
resendSignupOtp(@Body() data: ResendSignupOtpDto) {
  return this.authService.resendSignupOtp(data);
}

@Post('verify-signup-otp')
async verifySignupOtp(
  @Body() data: VerifySignupOtpDto,
  @Res({ passthrough: true }) response: Response,
) {
  const { refreshToken, ...result } =
    await this.authService.verifySignupOtp(data);

  response.cookie('refresh_token', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return result;
}

  @Post('login')
  async login(
    @Body() data: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { refreshToken, ...result } = await this.authService.login(data);

    response.cookie('refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/auth',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return result;
  }

  @Post('refresh')
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const refreshToken = request.cookies?.refresh_token;

    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token missing');
    }

    const result = await this.authService.refreshSession(refreshToken);

    response.cookie('refresh_token', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/auth',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return {
      accessToken: result.accessToken,
    };
  }

  @Post('logout')
async logout(
  @Req() request: Request,
  @Res({ passthrough: true }) response: Response,
) {
  const refreshToken = request.cookies?.refresh_token;

  await this.authService.logout(refreshToken);

  response.clearCookie('refresh_token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/auth',
  });

  return {
    message: 'Logged out successfully',
  };
}

@Get('profile')
@UseGuards(JwtAuthGuard)
getProfile(@Req() request: Request) {
  if (!request.user?.id) {
    throw new UnauthorizedException('Unauthorized');
  }

  return this.authService.getProfile(request.user.id);
}
  
}
