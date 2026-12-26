import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { GradeRevisionReason } from '../../generated/prisma/client';
import { IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';
export class GradeDto {
  @ApiProperty() @IsString() submissionId!: string;
  @ApiProperty() @IsNumber() @Min(0) score!: number;
  @ApiProperty() @IsNumber() @Min(0) maxScore!: number;
  @ApiPropertyOptional() @IsOptional() @IsString() feedback?: string;
}
export class UpdateGradeDto {
  @ApiProperty() @IsNumber() @Min(0) score!: number;
  @ApiProperty() @IsNumber() @Min(0) maxScore!: number;
  @ApiPropertyOptional() @IsOptional() @IsString() feedback?: string;
  @ApiPropertyOptional({ enum: GradeRevisionReason })
  @IsOptional()
  @IsEnum(GradeRevisionReason)
  reason?: GradeRevisionReason;
  @ApiPropertyOptional() @IsOptional() @IsString() comment?: string;
}
