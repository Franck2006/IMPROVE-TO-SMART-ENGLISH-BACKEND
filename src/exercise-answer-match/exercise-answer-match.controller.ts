import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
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

@ApiTags('Exercise matching answers')
@ApiBearerAuth()
@Roles('ADMIN', 'COACH', 'STUDENT')
@Controller('exercise-answer-matches')
export class ExerciseAnswerMatchController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly service: ExerciseDetailService,
  ) {}
  @Get('get-all/:exerciseAnswerId')
  @ApiOperation({
    summary: 'List matching responses',
    description: 'Returns paginated matching responses for an answer.',
  })
  @ApiParam({ name: 'exerciseAnswerId' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async list(
    @Param('exerciseAnswerId') id: string,
    @CurrentUser() user: User,
    @Query() p: PaginationDto,
  ) {
    await this.service.ensureOwnAnswer(id, user);
    return this.service.list(
      this.prisma.exerciseAnswerMatch,
      { exerciseAnswerId: id },
      p,
      { matchingPair: true },
    );
  }
  @Post('save')
  @Roles('STUDENT')
  @ApiOperation({
    summary: 'Save matching response',
    description:
      'Creates or updates the selected right-side text for a matching pair.',
  })
  async save(@Body() body: any, @CurrentUser() user: User) {
    await this.service.ensureOwnAnswer(body.exerciseAnswerId, user);
    const where = {
      exerciseAnswerId_matchingPairId: {
        exerciseAnswerId: body.exerciseAnswerId,
        matchingPairId: body.matchingPairId,
      },
    };
    return this.prisma.exerciseAnswerMatch.upsert({
      where,
      create: body,
      update: body,
    });
  }
  @Delete('delete/:id')
  @Roles('STUDENT')
  @ApiOperation({
    summary: 'Delete matching response',
    description:
      'Removes a matching response from the authenticated student’s answer.',
  })
  @ApiParam({ name: 'id' })
  async remove(@Param('id') id: string, @CurrentUser() user: User) {
    const row = await this.service.require(
      this.prisma.exerciseAnswerMatch,
      { id },
      'Matching response not found',
    );
    await this.service.ensureOwnAnswer(row.exerciseAnswerId, user);
    return this.prisma.exerciseAnswerMatch.delete({ where: { id } });
  }
}
