import { Module } from '@nestjs/common';
import { AdminAppointmentsController, PublicAppointmentsController } from './appointments.controller';
import { AppointmentQuery, AppointmentsService } from './appointments.service';

@Module({ controllers: [PublicAppointmentsController, AdminAppointmentsController], providers: [AppointmentsService, AppointmentQuery] })
export class AppointmentsModule {}
