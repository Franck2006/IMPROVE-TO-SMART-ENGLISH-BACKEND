import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MinLength } from 'class-validator';
export class CreateFlashcardExampleDto {
  @ApiProperty() @IsString() @MinLength(1) sentence!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() translation?: string;
  @ApiProperty() @IsString() flashcardId!: string;
}
