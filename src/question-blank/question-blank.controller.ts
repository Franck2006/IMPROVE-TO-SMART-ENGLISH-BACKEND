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

@ApiTags('Question blanks')
@ApiBearerAuth()
@Roles('ADMIN', 'COACH')
@Controller('question-blanks')
export class QuestionBlankController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly service: ExerciseDetailService,
  ) {}
  @Get('get-all/:questionId')
  @ApiOperation({
    summary: 'List question blanks',
    description: 'Lists paginated blanks and accepted answers for a question.',
  })
  @ApiParam({ name: 'questionId' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  list(@Param('questionId') questionId: string, @Query() p: PaginationDto) {
    return this.service.list(this.prisma.questionBlank, { questionId }, p, {
      acceptedAnswers: true,
    });
  }
  @Post('create')
  @ApiOperation({
    summary: 'Create question blank',
    description: 'Adds a positioned blank to a fill-in-the-blank question.',
  })
  create(@Body() body: any) {
    return this.prisma.questionBlank.create({ data: body });
  }
  @Patch('update/:id')
  @ApiOperation({
    summary: 'Update question blank',
    description: 'Updates the position of a question blank.',
  })
  @ApiParam({ name: 'id' })
  async update(@Param('id') id: string, @Body() body: any) {
    await this.service.require(
      this.prisma.questionBlank,
      { id },
      'Question blank not found',
    );
    return this.prisma.questionBlank.update({ where: { id }, data: body });
  }
  @Delete('delete/:id')
  @ApiOperation({
    summary: 'Delete question blank',
    description: 'Deletes a blank and its accepted answers.',
  })
  @ApiParam({ name: 'id' })
  async remove(@Param('id') id: string) {
    await this.service.require(
      this.prisma.questionBlank,
      { id },
      'Question blank not found',
    );
    return this.prisma.questionBlank.delete({ where: { id } });
  }
}
