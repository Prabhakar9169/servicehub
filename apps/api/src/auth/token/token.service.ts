import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async generateAccessToken(userId: string, email: string) {
    return this.jwtService.signAsync({
      sub: userId,
      email,
      type: 'access',
    });
  }

  async generateRefreshToken(userId: string) {
    return this.jwtService.signAsync(
      {
        sub: userId,
        type: 'refresh',
      },
      {
        secret: this.configService.getOrThrow<string>(
          'REFRESH_TOKEN_SECRET',
        ),
        expiresIn: '7d',
      },
    );
  }

  async verifyRefreshToken(token: string) {
    return this.jwtService.verifyAsync(token, {
      secret: this.configService.getOrThrow<string>(
        'REFRESH_TOKEN_SECRET',
      ),
    });
  }

  getRefreshTokenExpiry(): Date {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  return expiresAt;
}
}