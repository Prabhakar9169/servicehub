import { IsInt, Min } from 'class-validator';
import { CreateBusinessDto } from '../../business/dto/create-business.dto.js';

export class ActivateTrialDto extends CreateBusinessDto {
  @IsInt()
  @Min(1)
  planId!: number;
}