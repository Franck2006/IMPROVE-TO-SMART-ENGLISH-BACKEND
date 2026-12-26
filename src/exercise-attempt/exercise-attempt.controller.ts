import { Controller, Get, Param, Post, Query } from '@nestjs/common';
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
import { ExerciseService } from '../exercise/exercise.service';
import { PrismaService } from '../prisma/prisma.service';

@ApiTags('Exercise attempts')
@ApiBearerAuth()
@Roles('ADMIN', 'COACH', 'STUDENT')
@Controller('exercise-attempts')
export class ExerciseAttemptController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly service: ExerciseDetailService,
    private readonly exerciseService: ExerciseService,
  ) {}
  @Post('start/:exerciseId')
  @Roles('STUDENT')
  @ApiOperation({
    summary: 'Start exercise attempt',
    description: 'Starts an attempt for the authenticated student.',
  })
  @ApiParam({ name: 'exerciseId' })
  start(@Param('exerciseId') id: string, @CurrentUser() user: User) {
    return this.exerciseService.start(id, user);
  }
  @Get('get-my-attempts')
  @Roles('STUDENT')
  @ApiOperation({
    summary: 'List my attempts',
    description: 'Returns paginated attempts for the authenticated student.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  mine(@CurrentUser() user: User, @Query() p: PaginationDto) {
    return this.exerciseService.myAttempts(user, p);
  }
  @Get('get-one/:id')
  @ApiOperation({
    summary: 'Get an attempt',
    description: 'Returns an attempt and answers, subject to ownership.',
  })
  @ApiParam({ name: 'id' })
  async get(@Param('id') id: string, @CurrentUser() user: User) {
    await this.service.ensureOwnAttempt(id, user);
    return this.prisma.exerciseAttempt.findUnique({
      where: { id },
      include: {
        exercise: true,
        answers: { include: { matchingAnswers: true, blankAnswers: true } },
      },
    });
  }
}
