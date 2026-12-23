
import {
  IsDateString,
  IsEmail,
  IsInt,
  IsOptional,
  IsPhoneNumber,
  IsString,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateBookingDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  customerName: string;

  @IsPhoneNumber('IN')
  customerPhone: string;

  @IsOptional()
  @IsEmail()
  customerEmail?: string;

  @IsInt()
  @Min(1)
  serviceId: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  staffId?: number;

  @IsDateString()
  startsAt: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;
}
