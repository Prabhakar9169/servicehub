import { Module } from '@nestjs/common';

import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { PasswordService } from './password/password.service.js';
import { AuthRepository } from './repositories/auth.repository.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { TokenService } from './token/token.service.js';
import { JwtStrategy } from './strategies/jwt/jwt.service.js';
import { PassportModule } from '@nestjs/passport';
import { AdminGuard } from './guards/admin.guard.js';
import { EmailModule } from '../email/email.module.js';


@Module({
 imports: [
  PrismaModule,
  EmailModule,
   PassportModule.register({
    defaultStrategy: 'jwt',
  }),

  JwtModule.registerAsync({
    global: false,
    inject: [ConfigService],

    useFactory: (configService: ConfigService) => ({
      secret: configService.getOrThrow<string>(
        'ACCESS_TOKEN_SECRET',
      ),

      signOptions: {
        expiresIn: '15m',
      },
    }),
  }),
],
  controllers: [AuthController],
  providers: [
    AuthService,
    PasswordService,
    AuthRepository,
    TokenService,
    JwtStrategy,
    AdminGuard,
  ],
  exports: [
  
  AdminGuard,
],
})
export class AuthModule {}