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

@ApiTags('Exercise blank answers')
@ApiBearerAuth()
@Roles('ADMIN', 'COACH', 'STUDENT')
@Controller('exercise-answer-blanks')
export class ExerciseAnswerBlankController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly service: ExerciseDetailService,
  ) {}
  @Get('get-all/:exerciseAnswerId')
  @ApiOperation({
    summary: 'List blank responses',
    description: 'Returns paginated blank responses for an answer.',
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
      this.prisma.exerciseAnswerBlank,
      { exerciseAnswerId: id },
      p,
      { blank: true },
    );
  }
  @Post('save')
  @Roles('STUDENT')
  @ApiOperation({
    summary: 'Save blank response',
    description:
      'Creates or updates the response for a blank in the authenticated student’s answer.',
  })
  async save(@Body() body: any, @CurrentUser() user: User) {
    await this.service.ensureOwnAnswer(body.exerciseAnswerId, user);
    const where = {
      exerciseAnswerId_blankId: {
        exerciseAnswerId: body.exerciseAnswerId,
        blankId: body.blankId,
      },
    };
    return this.prisma.exerciseAnswerBlank.upsert({
      where,
      create: body,
      update: body,
    });
  }
  @Delete('delete/:id')
  @Roles('STUDENT')
  @ApiOperation({
    summary: 'Delete blank response',
    description:
      'Removes a blank response from the authenticated student’s answer.',
  })
  @ApiParam({ name: 'id' })
  async remove(@Param('id') id: string, @CurrentUser() user: User) {
    const row = await this.service.require(
      this.prisma.exerciseAnswerBlank,
      { id },
      'Blank response not found',
    );
    await this.service.ensureOwnAnswer(row.exerciseAnswerId, user);
    return this.prisma.exerciseAnswerBlank.delete({ where: { id } });
  }
}
