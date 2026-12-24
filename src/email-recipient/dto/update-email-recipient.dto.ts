import { ApiProperty } from '@nestjs/swagger';
import { EmailRecipientStatus } from '../../../generated/prisma/client';
import { IsEnum } from 'class-validator';
export class UpdateEmailRecipientDto {
  @ApiProperty({ enum: EmailRecipientStatus }) @IsEnum(EmailRecipientStatus) status!: EmailRecipientStatus;
}
