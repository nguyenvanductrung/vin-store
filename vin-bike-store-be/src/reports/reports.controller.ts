import { Controller, Get, Header, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles, RolesGuard } from '../auth/roles';
import { ReportsService } from './reports.service';

@ApiTags('Báo cáo doanh thu')
@ApiBearerAuth()
@Controller('admin/reports')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('ADMIN')
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}
  @Get('sales') sales(@Query('from') from?: string, @Query('to') to?: string) { return this.reports.sales(from, to); }
  @Get('sales.csv')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="vin-store-sales.csv"')
  csv(@Query('from') from?: string, @Query('to') to?: string) { return this.reports.csv(from, to); }
}
