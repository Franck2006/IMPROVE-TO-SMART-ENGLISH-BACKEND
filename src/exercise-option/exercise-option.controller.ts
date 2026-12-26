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
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { ExerciseDetailService } from '../exercise/exercise-detail.service';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('Exercise options')
@ApiBearerAuth()
@Roles('ADMIN', 'COACH')
@Controller('exercise-options')
export class ExerciseOptionController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly service: ExerciseDetailService,
  ) {}
  @Get('get-all/:questionId')
  @ApiOperation({
    summary: 'List options',
    description: 'Lists paginated answer options for a question.',
  })
  @ApiParam({ name: 'questionId' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  list(@Param('questionId') questionId: string, @Query() page: PaginationDto) {
    return this.service.list(this.prisma.exerciseOption, { questionId }, page);
  }
  @Post('create')
  @ApiOperation({
    summary: 'Create option',
    description: 'Adds an answer option to a question.',
  })
  create(@Body() body: any) {
    return this.prisma.exerciseOption.create({ data: body });
  }
  @Patch('update/:id')
  @ApiOperation({
    summary: 'Update option',
    description: 'Updates option text or correctness.',
  })
  @ApiParam({ name: 'id' })
  async update(@Param('id') id: string, @Body() body: any) {
    await this.service.require(
      this.prisma.exerciseOption,
      { id },
      'Exercise option not found',
    );
    return this.prisma.exerciseOption.update({ where: { id }, data: body });
  }
  @Delete('delete/:id')
  @ApiOperation({
    summary: 'Delete option',
    description: 'Deletes an answer option.',
  })
  @ApiParam({ name: 'id' })
  async remove(@Param('id') id: string) {
    await this.service.require(
      this.prisma.exerciseOption,
      { id },
      'Exercise option not found',
    );
    return this.prisma.exerciseOption.delete({ where: { id } });
  }
}
