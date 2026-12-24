import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class CreateEmailCampaignDto {
  @ApiProperty() @IsString() @MinLength(1) title!: string;
  @ApiProperty() @IsString() @MinLength(1) subject!: string;
  @ApiProperty({ description: 'HTML or plain text email body.' }) @IsString() @MinLength(1) body!: string;
}
