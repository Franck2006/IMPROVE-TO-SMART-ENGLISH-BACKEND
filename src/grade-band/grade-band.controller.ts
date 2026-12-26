import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { GradeBandDto } from './grade-band.dto';
import { GradeBandService } from './grade-band.service';
@ApiTags('Grade bands')
@ApiBearerAuth()
@Roles('ADMIN')
@Controller('grade-bands')
export class GradeBandController {
  constructor(private readonly service: GradeBandService) {}
  @Get('get-all/:scaleId')
  @ApiOperation({
    summary: 'List grade bands',
    description: 'Returns paginated score bands for a grading scale.',
  })
  @ApiParam({ name: 'scaleId' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  list(@Param('scaleId') id: string, @Query() p: PaginationDto) {
    return this.service.findAll(id, p);
  }
  @Post('create')
  @ApiOperation({
    summary: 'Create grade band',
    description: 'Adds a percentage band to a grading scale.',
  })
  @ApiResponse({
    status: 400,
    description: 'Minimum percentage exceeds maximum.',
  })
  create(@Body() d: GradeBandDto) {
    return this.service.create(d);
  }
  @Patch('update/:id')
  @ApiOperation({
    summary: 'Update grade band',
    description: 'Updates a grading scale band.',
  })
  @ApiParam({ name: 'id' })
  update(@Param('id') id: string, @Body() d: Partial<GradeBandDto>) {
    return this.service.update(id, d);
  }
  @Delete('delete/:id')
  @ApiOperation({
    summary: 'Delete grade band',
    description: 'Deletes a grading scale band.',
  })
  @ApiParam({ name: 'id' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
