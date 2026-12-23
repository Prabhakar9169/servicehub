
import { Module } from '@nestjs/common';
import { BusinessController } from './business.controller.js';
import { BusinessService } from './business.service.js';
import { BusinessRepository } from './repositories/business.repository.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  imports: [PrismaModule],
  controllers: [BusinessController],
  providers: [
    BusinessService,
    BusinessRepository,
  ],
})
export class BusinessModule {}
