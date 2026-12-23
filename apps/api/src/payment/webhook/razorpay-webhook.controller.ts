
import {
  Controller,
  Post,
  Headers,
  Req,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';

import {
  createHmac,
  timingSafeEqual,
} from 'node:crypto';

import type { RawBodyRequest } from '@nestjs/common';
import { PaymentService } from '../payment.service.js';
import { Request } from 'express';

@Controller('payments/webhook')
export class RazorpayWebhookController {
    constructor(
  private readonly paymentService: PaymentService,
) {}
  @Post()
  async handleWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('x-razorpay-signature') signature: string,
  ) {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      throw new Error('Razorpay webhook secret is not configured');
    }

    if (!signature || !req.rawBody) {
      throw new BadRequestException('Missing webhook signature or body');
    }

    const expectedSignature = createHmac('sha256', webhookSecret)
      .update(req.rawBody)
      .digest('hex');

    const expectedBuffer = Buffer.from(expectedSignature, 'hex');
    const receivedBuffer = Buffer.from(signature, 'hex');

    if (
      expectedBuffer.length !== receivedBuffer.length ||
      !timingSafeEqual(expectedBuffer, receivedBuffer)
    ) {
      throw new UnauthorizedException('Invalid webhook signature');
    }

    const event = req.body;

    if (event.event === 'payment.captured') {
  await this.paymentService.handleCapturedWebhook(event);
}

    return { received: true };
  }
}
