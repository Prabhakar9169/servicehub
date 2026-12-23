
import {
  Controller,
  Post,
  UseGuards,
  Req,
  Body,
  Query,
  Get
} from '@nestjs/common';

import { PaymentService } from './payment.service.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { VerifyPaymentDto } from './dto/verify-payment.dto.js';

@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentController {
  constructor(
    private readonly paymentService: PaymentService,
  ) {}

  @Post('renewal/order')
  createRenewalOrder(@Req() req: any) {
    return this.paymentService.createRenewalOrder(
      req.user.id,
    );
  }

  @Post('renewal/verify')
verifyPayment(
  @Req() req: any,
  @Body() dto: VerifyPaymentDto,
) {
  return this.paymentService.verifyPayment(req.user.id, dto);
}


@Get('renewal/status')
getPaymentStatus(
  @Req() req: any,
  @Query('orderId') orderId: string,
) {
  return this.paymentService.getPaymentStatus(
    req.user.id,
    orderId,
  );
}


@Get('renewal/details')
getRenewalDetails(@Req() req: any) {
  return this.paymentService.getRenewalDetails(req.user.id);
}


}
