
import {
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';

import Razorpay from 'razorpay';

@Injectable()
export class RazorpayService {
  public readonly client: Razorpay;

  constructor() {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      throw new InternalServerErrorException(
        'Razorpay API credentials are missing.',
      );
    }

    this.client = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });
  }

  getKeyId(): string {
    return process.env.RAZORPAY_KEY_ID!;
  }
}
