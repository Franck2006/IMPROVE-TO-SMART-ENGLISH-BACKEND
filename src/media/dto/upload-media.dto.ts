import { ApiProperty } from '@nestjs/swagger';
import { MediaType } from '../../../generated/prisma/client';
import { IsEnum } from 'class-validator';

export class UploadMediaDto {
  @ApiProperty({ enum: MediaType, description: 'Media category for the uploaded file.' })
  @IsEnum(MediaType)
  type!: MediaType;
}
