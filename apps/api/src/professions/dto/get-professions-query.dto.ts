
import { IsIn, IsOptional } from 'class-validator';

export class GetProfessionsQueryDto {
  @IsOptional()
  @IsIn(['ALL', 'ACTIVE', 'INACTIVE'])
  status?: 'ALL' | 'ACTIVE' | 'INACTIVE';
}
