import { IsNotEmpty, IsUUID } from 'class-validator';

export class ResendSignupOtpDto {
  @IsUUID()
  @IsNotEmpty()
  userId!: string;
}