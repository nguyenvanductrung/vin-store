import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import type { AuthPrincipal } from './auth.service';
import { CreateStaffDto, LoginDto, RegisterDto, UpdateAccountStatusDto, UpdateProfileDto } from './dto/login.dto';
import { CurrentUser, Roles, RolesGuard } from './roles';

@ApiTags('Xác thực và tài khoản')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Đăng ký tài khoản khách hàng' })
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @ApiOperation({ summary: 'Đăng nhập' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('logout')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  logout(@CurrentUser() principal: AuthPrincipal) {
    return this.authService.logout(principal);
  }

  @Get('profile')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  profile(@CurrentUser() principal: AuthPrincipal) {
    return this.authService.getProfile(principal);
  }

  @Patch('profile')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  updateProfile(@CurrentUser() principal: AuthPrincipal, @Body() dto: UpdateProfileDto) {
    return this.authService.updateProfile(principal, dto);
  }
}

@ApiTags('Quản trị tài khoản')
@ApiBearerAuth()
@Controller('admin/accounts')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('ADMIN')
export class AdminAccountsController {
  constructor(private readonly authService: AuthService) {}

  @Get('audit')
  audit(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.authService.listAccountAuditLogs(Number(page) || 1, Number(limit) || 50);
  }

  @Get()
  list(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.authService.listAccounts(Number(page) || 1, Number(limit) || 20);
  }

  @Post('staff')
  createStaff(
    @CurrentUser() principal: AuthPrincipal,
    @Body() body: CreateStaffDto,
  ) {
    return this.authService.createStaff(principal, body);
  }

  @Patch(':id')
  update(
    @CurrentUser() principal: AuthPrincipal,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAccountStatusDto,
  ) {
    return this.authService.updateAccount(principal, id, dto);
  }
}
