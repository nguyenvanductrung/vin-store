import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser, Roles, RolesGuard } from '../auth/roles';
import type { AuthPrincipal } from '../auth/auth.service';
import { AppointmentsService, AppointmentQuery } from './appointments.service';
import { CreateAppointmentDto, UpdateAppointmentDto } from './appointments.dto';

@ApiTags('Tư vấn và lái thử')
@Controller('appointments')
export class PublicAppointmentsController {
  constructor(private readonly appointments: AppointmentsService) {}
  @Post() create(@Body() dto: CreateAppointmentDto) { return this.appointments.create(dto); }
}

@ApiTags('Quản lý yêu cầu tư vấn và lái thử')
@ApiBearerAuth()
@Controller('admin/appointments')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('STAFF', 'ADMIN')
export class AdminAppointmentsController {
  constructor(private readonly appointments: AppointmentsService, private readonly query: AppointmentQuery) {}
  @Get() list(@Query('status') status?: string) { return this.appointments.list(this.query.toStatus(status)); }
  @Patch(':id') update(@CurrentUser() user: AuthPrincipal, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateAppointmentDto) { return this.appointments.update(id, user.id, dto); }
}
