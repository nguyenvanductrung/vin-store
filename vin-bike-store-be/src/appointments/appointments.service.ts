import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AppointmentStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAppointmentDto, UpdateAppointmentDto } from './appointments.dto';

@Injectable()
export class AppointmentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateAppointmentDto) {
    const scheduledAt = new Date(input.scheduledAt);
    if (!Number.isFinite(scheduledAt.getTime()) || scheduledAt.getTime() <= Date.now()) throw new BadRequestException('Thời gian hẹn phải nằm trong tương lai.');
    const motorcycle = await this.prisma.motorcycle.findFirst({ where: { id: input.motorcycleId, stock_status: 'available', is_discontinued: false }, select: { id: true } });
    if (!motorcycle) throw new NotFoundException('Không tìm thấy dòng xe đang kinh doanh.');
    return this.prisma.appointment.create({ data: { ...input, name: input.name.trim(), phone: input.phone.trim(), scheduledAt }, include: { motorcycle: { select: { id: true, name: true, slug: true } } } });
  }

  list(status?: AppointmentStatus) {
    return this.prisma.appointment.findMany({ where: status ? { status } : {}, orderBy: [{ scheduledAt: 'asc' }, { createdAt: 'desc' }], include: { motorcycle: { select: { id: true, name: true, slug: true } }, assignedTo: { select: { id: true, name: true } } } });
  }

  async update(id: number, actorId: number, input: UpdateAppointmentDto) {
    const existing = await this.prisma.appointment.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Không tìm thấy yêu cầu chăm sóc.');
    const allowed: Record<AppointmentStatus, AppointmentStatus[]> = { NEW: ['CONTACTED', 'CLOSED'], CONTACTED: ['CLOSED', 'NEW'], CLOSED: [] };
    if (existing.status !== input.status && !allowed[existing.status].includes(input.status)) throw new BadRequestException('Trạng thái chăm sóc không hợp lệ.');
    return this.prisma.appointment.update({ where: { id }, data: { status: input.status, staffNote: input.staffNote?.trim(), assignedToId: actorId }, include: { motorcycle: { select: { id: true, name: true } } } });
  }
}

@Injectable()
export class AppointmentQuery {
  toStatus(value?: string): AppointmentStatus | undefined {
    if (!value) return undefined;
    if (!Object.values(AppointmentStatus).includes(value as AppointmentStatus)) throw new BadRequestException('Trạng thái chăm sóc không hợp lệ.');
    return value as AppointmentStatus;
  }
}
