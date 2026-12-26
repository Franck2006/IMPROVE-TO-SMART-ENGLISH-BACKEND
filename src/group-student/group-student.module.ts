import { Module } from '@nestjs/common';
import { GroupStudentController } from './group-student.controller';
import { GroupStudentService } from './group-student.service';
@Module({
  controllers: [GroupStudentController],
  providers: [GroupStudentService],
})
export class GroupStudentModule {}
