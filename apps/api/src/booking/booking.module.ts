
import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module.js';
import { BookingController } from './booking.controller.js';
import { BookingService } from './booking.service.js';
import { BookingRepository } from './repositories/booking.repository.js';

@Module({
  imports: [PrismaModule],
  controllers: [BookingController],
  providers: [BookingService, BookingRepository],
  exports: [BookingService],
})
export class BookingModule {}
