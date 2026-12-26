import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsString, Min, MinLength } from 'class-validator';
export class GradeBandDto {
  @ApiProperty() @IsString() @MinLength(1) label!: string;
  @ApiProperty({ minimum: 0, maximum: 100 })
  @IsNumber()
  @Min(0)
  minPercent!: number;
  @ApiProperty({ minimum: 0, maximum: 100 })
  @IsNumber()
  @Min(0)
  maxPercent!: number;
  @ApiProperty() @IsString() scaleId!: string;
}
