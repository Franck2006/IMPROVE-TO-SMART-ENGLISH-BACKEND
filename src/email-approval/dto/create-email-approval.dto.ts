import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ApprovalStatus } from '../../../generated/prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';
export class CreateEmailApprovalDto {
  @ApiProperty() @IsString() campaignId!: string;
  @ApiProperty({ enum: ApprovalStatus }) @IsEnum(ApprovalStatus) status!: ApprovalStatus;
  @ApiPropertyOptional() @IsOptional() @IsString() comment?: string;
}
