import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { BaseMotorcyclesService } from './base-motorcycles.service';
import { CreateBaseMotorcycleDto } from './dto/create-base-motorcycle.dto';
import { UpdateBaseMotorcycleDto } from './dto/update-base-motorcycle.dto';

@Controller('base-motorcycles')
export class BaseMotorcyclesController {
  constructor(private readonly baseMotorcyclesService: BaseMotorcyclesService) {}

  @Get()
  findAll() {
    return this.baseMotorcyclesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.baseMotorcyclesService.findOne(id);
  }

  @Post()
  @UseGuards(AuthGuard('jwt'))
  create(@Body() data: CreateBaseMotorcycleDto) {
    return this.baseMotorcyclesService.create(data);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'))
  update(@Param('id', ParseIntPipe) id: number, @Body() data: UpdateBaseMotorcycleDto) {
    return this.baseMotorcyclesService.update(id, data);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'))
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.baseMotorcyclesService.remove(id);
  }
}
