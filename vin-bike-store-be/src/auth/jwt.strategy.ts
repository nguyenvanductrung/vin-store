import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { getJwtSecret } from './jwt-secret';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: getJwtSecret(),
    });
  }

  async validate(payload: { sub?: number; principalType?: string; tokenVersion?: number }) {
    if (!payload.sub || !Number.isInteger(payload.sub)) throw new UnauthorizedException();
    if (payload.principalType === 'legacyAdmin') {
      const admin = await this.prisma.adminUser.findUnique({ where: { id: payload.sub } });
      if (!admin?.isActive || admin.tokenVersion !== payload.tokenVersion) throw new UnauthorizedException();
      return { id: admin.id, username: admin.username, role: 'ADMIN' as const, principalType: 'legacyAdmin' as const };
    }
    const account = await this.prisma.account.findUnique({ where: { id: payload.sub } });
    if (!account?.isActive || account.tokenVersion !== payload.tokenVersion) throw new UnauthorizedException();
    return {
      id: account.id,
      role: account.role,
      principalType: 'account' as const,
      email: account.email,
      username: account.username,
    };
  }
}
