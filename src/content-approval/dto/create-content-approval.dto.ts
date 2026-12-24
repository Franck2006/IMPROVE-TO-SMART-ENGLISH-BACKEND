import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ApprovalStatus } from '../../../generated/prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateContentApprovalDto {
  @ApiProperty({ description: 'Media content record to review.' })
  @IsString()
  mediaContentId!: string;

  @ApiProperty({ enum: ApprovalStatus })
  @IsEnum(ApprovalStatus)
  status!: ApprovalStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  comment?: string;
}
