import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ServicesModule } from './services/services.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { BusinessModule } from './business/business.module.js';
import { SubscriptionModule } from './subscription/subscription.module.js';
import { AdminModule } from './admin/admin.module.js';
import { ProfessionsModule } from './professions/professions.module.js';
import { StaffModule } from './staff/staff.module.js';
import { CustomerModule } from './customer/customer.module.js';
import { BookingModule } from './booking/booking.module.js';
import { PaymentModule } from './payment/payment.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ServicesModule,
    PrismaModule,
    AuthModule,
    BusinessModule,
    SubscriptionModule,
    AdminModule,
    StaffModule,
    ProfessionsModule,
    CustomerModule,
    BookingModule,
    PaymentModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}