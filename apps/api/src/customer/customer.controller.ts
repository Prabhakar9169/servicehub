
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

import { CustomerService } from './customer.service.js';
import { CreateCustomerDto } from './dto/create-customer.dto.js';
import { UpdateCustomerDto } from './dto/update-customer.dto.js';
import { GetCustomersDto } from './dto/get-customers.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

@Controller('customers')
@UseGuards(JwtAuthGuard)
export class CustomerController {
  constructor(
    private readonly customerService: CustomerService,
  ) {}

  @Post()
  create(@Req() req: any, @Body() dto: CreateCustomerDto) {
    return this.customerService.create(req.user.id, dto);
  }

  @Get()
  findAll(@Req() req: any, @Query() dto: GetCustomersDto) {
    return this.customerService.findAll(req.user.id, dto);
  }

  @Get('lookup')
lookupCustomer(
  @Req() req: any,
  @Query('phone') phone?: string,
  @Query('email') email?: string,
) {
  return this.customerService.lookupCustomer(
    req.user.id,
    phone,
    email,
  );
}

@Get(':id')
findOne(
  @Req() req: any,
  @Param('id', ParseIntPipe) id: number,
) {
  return this.customerService.findOne(req.user.id, id);
}



  @Patch(':id')
  update(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCustomerDto,
  ) {
    return this.customerService.update(
      req.user.id,
      id,
      dto,
    );
  }

  @Delete(':id')
  delete(
    @Req() req: any,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.customerService.delete(req.user.id, id);
  }



}
