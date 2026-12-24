import { Module } from '@nestjs/common';
import { CoachStudentController } from './coach-student.controller';
import { CoachStudentService } from './coach-student.service';

@Module({ controllers: [CoachStudentController], providers: [CoachStudentService] })
export class CoachStudentModule {}
