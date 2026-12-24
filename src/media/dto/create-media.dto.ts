import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MediaType } from '../../../generated/prisma/client';
import { IsEnum, IsInt, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class CreateMediaDto {
  @ApiProperty({ description: 'Path or key of the already uploaded object in Supabase Storage.' })
  @IsString()
  @MinLength(1)
  storageKey!: string;

  @ApiProperty({ example: 'public-media' })
  @IsString()
  @MinLength(1)
  bucket!: string;

  @ApiPropertyOptional({ description: 'Public or signed URL for the stored object.' })
  @IsOptional()
  @IsString()
  url?: string;

  @ApiProperty({ example: 'lesson-introduction.mp4' })
  @IsString()
  @MinLength(1)
  fileName!: string;

  @ApiProperty({ example: 'video/mp4' })
  @IsString()
  @MinLength(1)
  mimeType!: string;

  @ApiProperty({ enum: MediaType })
  @IsEnum(MediaType)
  type!: MediaType;

  @ApiProperty({ description: 'File size in bytes', minimum: 0 })
  @IsInt()
  @Min(0)
  size!: number;
}
