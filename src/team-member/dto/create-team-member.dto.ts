import { IsOptional, IsString, IsUUID, MinLength } from 'class-validator';

export class CreateTeamMemberDto {
  @IsString()
  @MinLength(1)
  name!: string;

  @IsOptional()
  @IsString()
  position?: string;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsUUID()
  userId?: string;

  @IsString()
  organizationId!: string;

  @IsOptional()
  @IsString()
  photoId?: string;
}
