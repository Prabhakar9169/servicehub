
import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

import { AuthRepository } from '../../repositories/auth.repository.js';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    configService: ConfigService,
    private readonly authRepository: AuthRepository,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),

      ignoreExpiration: false,

      secretOrKey: configService.getOrThrow<string>(
        'ACCESS_TOKEN_SECRET',
      ),
    });
  }

  async validate(payload: {
    sub: string;
    email: string;
    type: string;
  }) {
    if (!payload.sub || payload.type !== 'access') {
      throw new UnauthorizedException('Invalid access token');
    }

    const user = await this.authRepository.findUserById(
      payload.sub,
    );

    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive');
    }

    return {
      id: user.id,
      email: user.email,
      platformRole: user.platformRole,
    };
  }
}
