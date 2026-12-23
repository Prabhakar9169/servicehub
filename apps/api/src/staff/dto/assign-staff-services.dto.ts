import {
  IsArray,
  IsInt,
  ArrayUnique,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';

export class AssignStaffServicesDto {
  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  @Type(() => Number)
  serviceIds: number[];
}