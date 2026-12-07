import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { ApiTags, ApiOperation } from '@nestjs/swagger';

@ApiTags('Xác thực (Auth)')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({ summary: 'Đăng nhập' })
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @ApiOperation({ summary: 'Đăng xuất' })
  @Post('logout')
  logout() {
    // Với JWT thông thường, logout xử lý ở client (xóa token).
    // Tuy nhiên tạo API này để đồng bộ luồng hoặc nếu sau này cần invalidate token ở Redis/DB.
    return { message: 'Đăng xuất thành công', success: true };
  }
}
