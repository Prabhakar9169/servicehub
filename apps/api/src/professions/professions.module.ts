import { Module } from '@nestjs/common';

import { PrismaModule } from '../prisma/prisma.module.js';
import { ProfessionsController } from './professions.controller.js';
import { ProfessionsRepository } from './repositories/professions.repository.js';
import { ProfessionsService } from './professions.service.js';

@Module({
  imports: [PrismaModule],
  controllers: [ProfessionsController],
  providers: [ProfessionsService, ProfessionsRepository],
  exports: [ProfessionsService],
})
export class ProfessionsModule {}