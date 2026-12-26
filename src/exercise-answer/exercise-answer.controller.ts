import {
  BadRequestException,
  Body,
  Controller,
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
import type { User } from '../../generated/prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { ExerciseDetailService } from '../exercise/exercise-detail.service';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('Exercise answers')
@ApiBearerAuth()
@Roles('ADMIN', 'COACH', 'STUDENT')
@Controller('exercise-answers')
export class ExerciseAnswerController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly service: ExerciseDetailService,
  ) {}
  @Get('get-all/:attemptId')
  @ApiOperation({
    summary: 'List attempt answers',
    description: 'Lists paginated answers for an attempt the user can access.',
  })
  @ApiParam({ name: 'attemptId' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async list(
    @Param('attemptId') attemptId: string,
    @CurrentUser() user: User,
    @Query() p: PaginationDto,
  ) {
    await this.service.ensureOwnAttempt(attemptId, user);
    return this.service.list(this.prisma.exerciseAnswer, { attemptId }, p, {
      selectedOption: true,
      matchingAnswers: true,
      blankAnswers: true,
    });
  }
  @Post('save-answer')
  @Roles('STUDENT')
  @ApiOperation({
    summary: 'Save answer',
    description:
      'Creates or updates the authenticated student’s answer to a question in an attempt.',
  })
  async save(@Body() body: any, @CurrentUser() user: User) {
    const attempt = await this.service.ensureOwnAttempt(body.attemptId, user);
    const question = await this.service.require(
      this.prisma.exerciseQuestion,
      { id: body.questionId },
      'Question not found',
    );
    if (question.exerciseId !== attempt.exerciseId)
      throw new BadRequestException(
        'Question does not belong to this attempt exercise',
      );
    const where = {
      attemptId_questionId: {
        attemptId: body.attemptId,
        questionId: body.questionId,
      },
    };
    return this.prisma.exerciseAnswer.upsert({
      where,
      create: body,
      update: body,
    });
  }
  @Patch('update/:id')
  @Roles('STUDENT')
  @ApiOperation({
    summary: 'Update answer',
    description: 'Updates an answer belonging to the authenticated student.',
  })
  @ApiParam({ name: 'id' })
  async update(
    @Param('id') id: string,
    @Body() body: any,
    @CurrentUser() user: User,
  ) {
    await this.service.ensureOwnAnswer(id, user);
    return this.prisma.exerciseAnswer.update({ where: { id }, data: body });
  }
}
