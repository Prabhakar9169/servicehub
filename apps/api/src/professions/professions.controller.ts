
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';

import { ProfessionsService } from './professions.service.js';
import { CreateProfessionDto } from './dto/create-profession.dto.js';
import { UpdateProfessionDto } from './dto/update-profession.dto.js';
import { GetProfessionsQueryDto } from './dto/get-professions-query.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

@Controller('professions')
@UseGuards(JwtAuthGuard)
export class ProfessionsController {
  constructor(
    private readonly professionsService: ProfessionsService,
  ) {}

  @Post()
  create(
    @Req() req: { user: { id: string } },
    @Body() dto: CreateProfessionDto,
  ) {
    return this.professionsService.create(req.user.id, dto);
  }

  @Get()
  findAll(
    @Req() req: { user: { id: string } },
    @Query() query: GetProfessionsQueryDto,
  ) {
    return this.professionsService.findAll(req.user.id, query);
  }

  @Get(':id')
  findOne(
    @Req() req: { user: { id: string } },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.professionsService.findOne(req.user.id, id);
  }

  @Patch(':id')
  update(
    @Req() req: { user: { id: string } },
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProfessionDto,
  ) {
    return this.professionsService.update(
      req.user.id,
      id,
      dto,
    );
  }

  @Delete(':id')
  delete(
    @Req() req: { user: { id: string } },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.professionsService.delete(
      req.user.id,
      id,
    );
  }
}
