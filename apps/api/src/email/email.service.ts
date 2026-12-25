
import {
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class EmailService {
  constructor(private readonly configService: ConfigService) {}

  async sendSignupOtp(email: string, otp: string) {
    const enabled = this.configService.get<string>('ENABLE_EMAIL');

    if (enabled !== 'true') {
      throw new InternalServerErrorException(
        'Email service is disabled',
      );
    }

    const relayUrl = this.configService.get<string>('EMAIL_RELAY_URL');
    const secret = this.configService.get<string>('EMAIL_RELAY_SECRET');

    if (!relayUrl || !secret) {
      throw new InternalServerErrorException(
        'Email relay configuration is incomplete',
      );
    }

    try {
      const response = await fetch(relayUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          secret,
          to: email,
          subject: 'Verify your ServiceHub account',
          message: `Hello,

Use the following OTP to verify your ServiceHub account:

${otp}

This OTP will expire in 5 minutes.

If you did not request this verification, please ignore this email.

Regards,
ServiceHub Team`,
        }),
        redirect: 'manual',
        signal: AbortSignal.timeout(20000),
      });

      // Google Apps Script may redirect the response.
      let finalResponse = response;

      if (
        response.status >= 300 &&
        response.status < 400
      ) {
        const redirectUrl = response.headers.get('location');

        if (!redirectUrl) {
          throw new Error('Email relay redirect URL missing');
        }

        finalResponse = await fetch(redirectUrl, {
          method: 'GET',
          signal: AbortSignal.timeout(20000),
        });
      }

      const responseText = await finalResponse.text();

      if (!finalResponse.ok) {
        throw new Error(
          `Email relay HTTP error: ${finalResponse.status}`,
        );
      }

      const result = JSON.parse(responseText);

      if (!result.success) {
        throw new Error(result.message || 'Email delivery failed');
      }

      return { success: true };
    } catch (error) {
      console.error(
        'ServiceHub email relay error:',
        error instanceof Error ? error.message : error,
      );

      throw new InternalServerErrorException(
        'Unable to send verification email',
      );
    }
  }
}
