
import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';


import {
  createHmac,
  timingSafeEqual,
} from 'node:crypto';

import { randomUUID } from 'node:crypto';

import { PaymentRepository } from './repsitories/payment.repository.js';
import { RazorpayService } from './razorpay.service.js';

import { VerifyPaymentDto } from './dto/verify-payment.dto.js';


@Injectable()
export class PaymentService {
 
constructor(
  private readonly paymentRepository: PaymentRepository,
  private readonly razorpayService: RazorpayService,
) {}


  async createRenewalOrder(userId: string) {
    // 1. Find owner's business and latest subscription
    const details =
      await this.paymentRepository.findRenewalDetails(userId);

    if (!details) {
      throw new NotFoundException(
        'Business or subscription not found',
      );
    }

    const { business, subscription, plan } = details;

    // 2. Validate plan
    if (!plan.isActive) {
      throw new BadRequestException(
        'Selected subscription plan is unavailable',
      );
    }

    // 3. Check subscription expiry
    const now = new Date();

    const expiryDate =
      subscription.currentPeriodEnd ??
      subscription.trialEndsAt;

    if (!expiryDate || expiryDate > now) {
      throw new ConflictException(
        'Your current subscription has not expired yet',
      );
    }

    // 4. Calculate amount in paise
    const amountInPaise = plan.price
      .mul(100)
      .toNumber();

    if (!Number.isInteger(amountInPaise) || amountInPaise <= 0) {
      throw new BadRequestException(
        'Invalid subscription amount',
      );
    }

    // 5. Generate unique receipt
    const receipt = `renew_${randomUUID().replace(/-/g, '').slice(0, 32)}`;

    // 6. Create Razorpay order
    const razorpayOrder =
      await this.razorpayService.client.orders.create({
        amount: amountInPaise,
        currency: plan.currency,
        receipt,
        notes: {
          businessId: String(business.id),
          subscriptionId: subscription.id,
          planId: String(plan.id),
          purpose: 'subscription_renewal',
        },
      });

    // 7. Save pending payment in database
    const payment = await this.paymentRepository.createPayment({
      businessId: business.id,
      subscriptionId: subscription.id,
      amount: plan.price.toString(),
      currency: plan.currency,
      razorpayOrderId: razorpayOrder.id,
    });

    // 8. Return checkout details
    return {
      message: 'Payment order created successfully',

      payment: {
        id: payment.id,
        amount: amountInPaise,
        currency: plan.currency,
        status: payment.status,
      },

      razorpay: {
        keyId: this.razorpayService.getKeyId(),
        orderId: razorpayOrder.id,
      },

      business: {
        id: business.id,
        name: business.name,
      },

      plan: {
        id: plan.id,
        name: plan.name,
        price: plan.price.toString(),
      },
    };
  }


async verifyPayment(userId: string, dto: VerifyPaymentDto) {
  const {
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
    razorpay_signature: signature,
  } = dto;

  const payment =
    await this.paymentRepository.findPaymentForVerification(
      orderId,
      userId,
    );

  if (!payment) {
    throw new NotFoundException('Payment record not found');
  }

  if (payment.status === 'SUCCESS') {
    return {
      verified: true,
      message: 'Payment already verified',
    };
  }

  if (payment.status !== 'PENDING') {
    throw new BadRequestException('Payment cannot be verified');
  }

  const secret = process.env.RAZORPAY_KEY_SECRET;

  if (!secret) {
    throw new Error('Razorpay secret is not configured');
  }

  const expectedSignature = createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  const expectedBuffer = Buffer.from(expectedSignature, 'hex');
  const receivedBuffer = Buffer.from(signature, 'hex');

  if (
    expectedBuffer.length !== receivedBuffer.length ||
    !timingSafeEqual(expectedBuffer, receivedBuffer)
  ) {
    throw new BadRequestException('Invalid payment signature');
  }

  const razorpayPayment =
    await this.razorpayService.client.payments.fetch(paymentId);

  if (
    razorpayPayment.order_id !== orderId ||
    razorpayPayment.status !== 'captured'
  ) {
    throw new BadRequestException(
      'Payment is not captured or order does not match',
    );
  }

  const expectedAmount = payment.amount.mul(100).toNumber();

  if (
    razorpayPayment.amount !== expectedAmount ||
    razorpayPayment.currency !== payment.currency
  ) {
    throw new BadRequestException('Payment amount or currency mismatch');
  }

  return {
    verified: true,
    message: 'Payment verification successful. Awaiting webhook confirmation.',
    payment: {
      orderId,
      paymentId,
      status: razorpayPayment.status,
    },
  };
}


async handleCapturedWebhook(event: any) {
  const razorpayPayment = event?.payload?.payment?.entity;

  if (!razorpayPayment) {
    throw new BadRequestException(
      'Invalid Razorpay payment event payload',
    );
  }

  const result =
    await this.paymentRepository.processCapturedPayment({
      razorpayOrderId: razorpayPayment.order_id,
      razorpayPaymentId: razorpayPayment.id,
      paymentMethod: razorpayPayment.method,
      amount: razorpayPayment.amount,
      currency: razorpayPayment.currency,
    });

  if (!result.processed) {
    throw new BadRequestException(
      `Payment processing failed: ${result.reason}`,
    );
  }

  return result;
}


async getPaymentStatus(
  userId: string,
  orderId: string,
) {
  const payment =
    await this.paymentRepository.findPaymentStatus(
      orderId,
      userId,
    );

  if (!payment) {
    throw new NotFoundException('Payment not found');
  }

  return {
    payment: {
      ...payment,
      amount: payment.amount.toString(),
    },
  };
}


async getRenewalDetails(userId: string) {
  const details =
    await this.paymentRepository.findRenewalDetails(userId);

  if (!details) {
    throw new NotFoundException('Business or subscription not found');
  }

  const { business, subscription, plan } = details;

  return {
    business: {
      id: business.id,
      name: business.name,
    },
    plan: {
      id: plan.id,
      name: plan.name,
      description: plan.description,
      price: plan.price.toString(),
      currency: plan.currency,
      billingInterval: plan.billingInterval,
    },
    subscription: {
      id: subscription.id,
      status: subscription.status,
      currentPeriodEnd: subscription.currentPeriodEnd,
      trialEndsAt: subscription.trialEndsAt,
    },
  };
}


}
