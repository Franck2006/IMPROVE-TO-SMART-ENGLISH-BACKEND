import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class AddGroupStudentDto {
  @ApiProperty({ description: 'Class group ID.' })
  @IsString()
  @MinLength(1)
  groupId!: string;

  @ApiProperty({ description: 'Student profile ID.' })
  @IsString()
  @MinLength(1)
  studentId!: string;
}
