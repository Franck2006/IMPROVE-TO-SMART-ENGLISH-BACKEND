import { Module } from '@nestjs/common';
import { GradeRevisionController } from './grade-revision.controller';
import { GradeRevisionService } from './grade-revision.service';
@Module({
  controllers: [GradeRevisionController],
  providers: [GradeRevisionService],
})
export class GradeRevisionModule {}
