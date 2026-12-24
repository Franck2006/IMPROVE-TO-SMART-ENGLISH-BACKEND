import { IsDateString, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateStudentDto {
  @IsUUID()
  userId!: string;

  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  bio?: string;
}
