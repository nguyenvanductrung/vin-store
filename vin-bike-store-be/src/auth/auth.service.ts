import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma, AccountRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegisterDto, UpdateAccountStatusDto, UpdateProfileDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';

export type AuthPrincipal = {
  id: number;
  role: AccountRole;
  principalType: 'account' | 'legacyAdmin';
};

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    const password = await bcrypt.hash(dto.password, 12);
    try {
      const account = await this.prisma.account.create({
        data: {
          email,
          password,
          name: dto.name.trim(),
          phone: dto.phone?.trim() || null,
          role: 'CUSTOMER',
          cart: { create: {} },
        },
      });
      return this.issueToken(account.id, account.role, account.tokenVersion, 'account', {
        id: account.id,
        email: account.email,
        name: account.name,
        role: account.role,
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Email này đã được đăng ký.');
      }
      throw error;
    }
  }

  async login(dto: LoginDto) {
    const identifier = (dto.email ?? dto.identifier ?? dto.username ?? '').trim();
    if (!identifier) throw new UnauthorizedException('Tên đăng nhập hoặc mật khẩu không đúng');

    const account = identifier.includes('@')
      ? await this.prisma.account.findUnique({ where: { email: identifier.toLowerCase() } })
      : await this.prisma.account.findUnique({ where: { username: identifier } });

    if (account) {
      if (!account.isActive || !(await bcrypt.compare(dto.password, account.password))) {
        throw new UnauthorizedException('Tên đăng nhập hoặc mật khẩu không đúng');
      }
      return this.issueToken(account.id, account.role, account.tokenVersion, 'account', {
        id: account.id,
        email: account.email,
        username: account.username,
        name: account.name,
        role: account.role,
      });
    }

    // Keep logins working for local AdminUser rows created before the account model was added.
    const legacy = identifier.includes('@')
      ? null
      : await this.prisma.adminUser.findUnique({ where: { username: identifier } });
    if (!legacy || !legacy.isActive || !(await bcrypt.compare(dto.password, legacy.password))) {
      throw new UnauthorizedException('Tên đăng nhập hoặc mật khẩu không đúng');
    }
    return this.issueToken(legacy.id, 'ADMIN', legacy.tokenVersion, 'legacyAdmin', {
      id: legacy.id,
      username: legacy.username,
      name: legacy.username,
      role: 'ADMIN',
    });
  }

  async logout(principal: AuthPrincipal) {
    if (principal.principalType === 'legacyAdmin') {
      await this.prisma.adminUser.update({
        where: { id: principal.id },
        data: { tokenVersion: { increment: 1 } },
      });
    } else {
      await this.prisma.account.update({
        where: { id: principal.id },
        data: { tokenVersion: { increment: 1 } },
      });
    }
    return { success: true, message: 'Đăng xuất thành công.' };
  }

  async getProfile(principal: AuthPrincipal) {
    if (principal.principalType === 'legacyAdmin') {
      const admin = await this.prisma.adminUser.findUnique({ where: { id: principal.id } });
      if (!admin) throw new NotFoundException('Không tìm thấy tài khoản.');
      return { id: admin.id, username: admin.username, name: admin.username, role: 'ADMIN' as const };
    }
    const account = await this.prisma.account.findUnique({
      where: { id: principal.id },
      select: { id: true, email: true, username: true, name: true, phone: true, address: true, role: true },
    });
    if (!account) throw new NotFoundException('Không tìm thấy tài khoản.');
    return account;
  }

  async updateProfile(principal: AuthPrincipal, dto: UpdateProfileDto) {
    if (principal.principalType === 'legacyAdmin') {
      throw new UnauthorizedException('Tài khoản cũ chỉ được dùng để đăng nhập quản trị.');
    }
    return this.prisma.account.update({
      where: { id: principal.id },
      data: {
        name: dto.name === undefined ? undefined : dto.name.trim(),
        phone: dto.phone === undefined ? undefined : dto.phone.trim() || null,
        address: dto.address === undefined ? undefined : dto.address.trim() || null,
      },
      select: { id: true, email: true, username: true, name: true, phone: true, address: true, role: true },
    });
  }

  async listAccounts(page = 1, limit = 20) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));
    const [data, total] = await Promise.all([
      this.prisma.account.findMany({
        select: { id: true, email: true, username: true, name: true, phone: true, role: true, isActive: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
        skip: (safePage - 1) * safeLimit,
        take: safeLimit,
      }),
      this.prisma.account.count(),
    ]);
    return { data, meta: { page: safePage, limit: safeLimit, total, totalPages: Math.ceil(total / safeLimit) } };
  }

  async listAccountAuditLogs(page = 1, limit = 50) {
    const safePage = Math.max(1, page);
    const safeLimit = Math.min(100, Math.max(1, limit));
    const where = { targetType: 'Account' };
    const [data, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (safePage - 1) * safeLimit,
        take: safeLimit,
        include: { actor: { select: { id: true, name: true, email: true } } },
      }),
      this.prisma.auditLog.count({ where }),
    ]);
    return { data, meta: { page: safePage, limit: safeLimit, total, totalPages: Math.ceil(total / safeLimit) } };
  }

  async updateAccount(principal: AuthPrincipal, id: number, dto: UpdateAccountStatusDto) {
    if (principal.principalType !== 'account') throw new UnauthorizedException();
    const target = await this.prisma.account.findUnique({ where: { id } });
    if (!target) throw new NotFoundException('Không tìm thấy tài khoản.');
    if (id === principal.id && dto.isActive === false) {
      throw new ConflictException('Không thể khóa chính tài khoản đang đăng nhập.');
    }
    if (dto.isActive === undefined && dto.role === undefined) throw new ConflictException('Cần cung cấp trạng thái khóa hoặc vai trò mới.');
    return this.prisma.$transaction(async (tx) => {
      const latest = await tx.account.findUniqueOrThrow({ where: { id } });
      const nextRole = dto.role ?? latest.role;
      const nextActive = dto.isActive ?? latest.isActive;
      if (latest.role === 'ADMIN' && latest.isActive && (nextRole !== 'ADMIN' || !nextActive)) {
        const activeAdmins = await tx.account.count({ where: { role: 'ADMIN', isActive: true } });
        if (activeAdmins <= 1) throw new ConflictException('Không thể khóa hoặc hạ quyền Admin đang hoạt động cuối cùng.');
      }
      const updated = await tx.account.update({
        where: { id },
        data: { isActive: dto.isActive, role: dto.role, tokenVersion: { increment: 1 } },
        select: { id: true, email: true, username: true, name: true, role: true, isActive: true },
      });
      await tx.auditLog.create({
        data: {
          actorId: principal.id,
          action: dto.isActive === undefined ? 'ACCOUNT_ROLE_UPDATED' : dto.isActive ? 'ACCOUNT_UNLOCKED' : 'ACCOUNT_LOCKED',
          targetType: 'Account',
          targetId: String(id),
          details: { previousRole: latest.role, role: updated.role, isActive: updated.isActive },
        },
      });
      return updated;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  }

  async createStaff(principal: AuthPrincipal, input: { email: string; name: string; password: string }) {
    if (principal.principalType !== 'account') throw new UnauthorizedException();
    const password = await bcrypt.hash(input.password, 12);
    try {
      const account = await this.prisma.account.create({
        data: {
          email: input.email.trim().toLowerCase(),
          name: input.name.trim(),
          password,
          role: 'STAFF',
          isActive: true,
        },
        select: { id: true, email: true, name: true, role: true, isActive: true },
      });
      await this.prisma.auditLog.create({
        data: { actorId: principal.id, action: 'STAFF_CREATED', targetType: 'Account', targetId: String(account.id) },
      });
      return account;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Email này đã được đăng ký.');
      }
      throw error;
    }
  }

  private issueToken(
    id: number,
    role: AccountRole | 'ADMIN',
    tokenVersion: number,
    principalType: AuthPrincipal['principalType'],
    user: Record<string, unknown>,
  ) {
    const access_token = this.jwtService.sign({ sub: id, role, tokenVersion, principalType });
    return { access_token, user };
  }
}
