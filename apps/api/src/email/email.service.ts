
import {
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { Transporter } from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly transporter: Transporter;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get<string>('EMAIL_HOST');
    const port = Number(this.configService.get<string>('EMAIL_PORT'));
    const user = this.configService.get<string>('EMAIL_USER');
    const pass = this.configService.get<string>('EMAIL_PASS');

    if (!host || !port || !user || !pass) {
      throw new Error('Email SMTP configuration is incomplete');
    }

    this.transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass,
      },
    });
  }

  async sendSignupOtp(email: string, otp: string) {
    const enabled = this.configService.get<string>('ENABLE_EMAIL');

    if (enabled !== 'true') {
      throw new InternalServerErrorException('Email service is disabled');
    }

    const from = this.configService.get<string>('EMAIL_USER');

    try {
      const result = await this.transporter.sendMail({
        from: `ServiceHub <${from}>`,
        to: email,
        subject: 'Verify your ServiceHub account',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto;">
            <h2>Verify your email address</h2>
            <p>Use the following OTP to verify your ServiceHub account:</p>
            <h1 style="letter-spacing: 8px;">${otp}</h1>
            <p>This OTP will expire in 5 minutes.</p>
            <p>If you did not request this verification, please ignore this email.</p>
          </div>
        `,
      });

      return result;
    } catch (error) {
      console.error('Gmail SMTP error:', error);
      throw new InternalServerErrorException(
        'Unable to send verification email',
      );
    }
  }
}
