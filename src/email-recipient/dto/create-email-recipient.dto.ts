import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString } from 'class-validator';
export class CreateEmailRecipientDto {
  @ApiProperty() @IsString() campaignId!: string;
  @ApiProperty() @IsEmail() email!: string;
}
