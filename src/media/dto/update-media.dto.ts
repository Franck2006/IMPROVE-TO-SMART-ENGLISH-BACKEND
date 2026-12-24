import { ApiPropertyOptional } from '@nestjs/swagger';
import { MediaType } from '../../../generated/prisma/client';
import { IsEnum, IsOptional } from 'class-validator';

export class UpdateMediaDto {
  @ApiPropertyOptional({ enum: MediaType, description: 'New media category. Defaults to the existing category.' })
  @IsOptional()
  @IsEnum(MediaType)
  type?: MediaType;
}
