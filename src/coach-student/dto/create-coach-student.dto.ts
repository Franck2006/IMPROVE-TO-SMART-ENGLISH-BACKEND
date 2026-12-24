import { IsString } from 'class-validator';

export class CreateCoachStudentDto {
  @IsString()
  studentId!: string;

  @IsString()
  coachId!: string;
}
