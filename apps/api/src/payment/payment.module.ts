
import { Module } from '@nestjs/common';

import { PaymentController } from './payment.controller.js';
import { PaymentService } from './payment.service.js';
import { PaymentRepository } from './repsitories/payment.repository.js';
import { RazorpayService } from './razorpay.service.js';
import { RazorpayWebhookController } from './webhook/razorpay-webhook.controller.js';
import { PrismaModule } from '../prisma/prisma.module.js';

@Module({
  imports: [PrismaModule],
  controllers: [PaymentController, RazorpayWebhookController],
  providers: [
    RazorpayService,
    PaymentRepository,
    PaymentService,
  ],
  exports: [
    RazorpayService,
    PaymentRepository,
    PaymentService,
  ],
})
export class PaymentModule {}
