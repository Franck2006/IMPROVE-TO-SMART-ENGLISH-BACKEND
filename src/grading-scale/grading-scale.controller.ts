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
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { GradingScaleDto } from './grading-scale.dto';
import { GradingScaleService } from './grading-scale.service';
@ApiTags('Grading scales')
@Controller('grading-scales')
export class GradingScaleController {
  constructor(private readonly service: GradingScaleService) {}
  @Public()
  @Get('get-all')
  @ApiOperation({
    summary: 'List grading scales',
    description: 'Returns paginated grading scales and their score bands.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  list(@Query() p: PaginationDto) {
    return this.service.findAll(p);
  }
  @Public()
  @Get('get-one/:id')
  @ApiOperation({
    summary: 'Get grading scale',
    description: 'Returns a scale and its bands.',
  })
  @ApiParam({ name: 'id' })
  @ApiResponse({ status: 404, description: 'Scale not found.' })
  get(@Param('id') id: string) {
    return this.service.findOne(id);
  }
  @Post('create')
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Create grading scale',
    description: 'Creates a grading scale. Admin only.',
  })
  create(@Body() d: GradingScaleDto) {
    return this.service.create(d);
  }
  @Patch('update/:id')
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Update grading scale',
    description: 'Updates a grading scale.',
  })
  @ApiParam({ name: 'id' })
  update(@Param('id') id: string, @Body() d: Partial<GradingScaleDto>) {
    return this.service.update(id, d);
  }
  @Delete('delete/:id')
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Delete grading scale',
    description: 'Deletes a scale and its bands.',
  })
  @ApiParam({ name: 'id' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
