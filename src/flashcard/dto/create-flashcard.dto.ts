import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MinLength } from 'class-validator';

export class CreateFlashcardDto {
  @ApiProperty() @IsString() @MinLength(1) front!: string;
  @ApiProperty() @IsString() @MinLength(1) back!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() pronunciation?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() explanation?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() categoryId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() imageId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() audioId?: string;
}
