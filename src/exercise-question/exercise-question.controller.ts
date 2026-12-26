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

@ApiTags('Exercise questions')
@ApiBearerAuth()
@Roles('ADMIN', 'COACH', 'STUDENT')
@Controller('exercise-questions')
export class ExerciseQuestionController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly service: ExerciseDetailService,
  ) {}
  @Get('get-all/:exerciseId')
  @ApiOperation({
    summary: 'List exercise questions',
    description:
      'Returns paginated questions and answer choices for an exercise.',
  })
  @ApiParam({ name: 'exerciseId' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  list(@Param('exerciseId') exerciseId: string, @Query() page: PaginationDto) {
    return this.service.list(
      this.prisma.exerciseQuestion,
      { exerciseId },
      page,
      { options: true, matchingPairs: true, blanks: true },
    );
  }
  @Post('create')
  @Roles('ADMIN', 'COACH')
  @ApiOperation({
    summary: 'Create exercise question',
    description: 'Adds a question to an exercise. Admins and coaches only.',
  })
  create(@Body() body: any) {
    return this.prisma.exerciseQuestion.create({ data: body });
  }
  @Patch('update/:id')
  @Roles('ADMIN', 'COACH')
  @ApiOperation({
    summary: 'Update exercise question',
    description: 'Updates question text, type, points, or position.',
  })
  @ApiParam({ name: 'id' })
  async update(@Param('id') id: string, @Body() body: any) {
    await this.service.require(
      this.prisma.exerciseQuestion,
      { id },
      'Exercise question not found',
    );
    return this.prisma.exerciseQuestion.update({ where: { id }, data: body });
  }
  @Delete('delete/:id')
  @Roles('ADMIN', 'COACH')
  @ApiOperation({
    summary: 'Delete exercise question',
    description:
      'Deletes a question and its nested options, blanks, and matching pairs.',
  })
  @ApiParam({ name: 'id' })
  async remove(@Param('id') id: string) {
    await this.service.require(
      this.prisma.exerciseQuestion,
      { id },
      'Exercise question not found',
    );
    return this.prisma.exerciseQuestion.delete({ where: { id } });
  }
}
