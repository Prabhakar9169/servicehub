
import { IsBoolean, IsOptional } from 'class-validator';
import { PartialType } from '@nestjs/mapped-types';
import { CreateProfessionDto } from './create-profession.dto.js';

export class UpdateProfessionDto extends PartialType(
  CreateProfessionDto,
) {
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

