import { IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateCoachDto {
  @IsUUID()
  userId!: string;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsString()
  expertise?: string;

  @IsOptional()
  @IsString()
  qualifications?: string;
}
