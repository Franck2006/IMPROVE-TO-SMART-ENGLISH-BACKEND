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
import type { User } from '../../generated/prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { ExerciseService } from './exercise.service';
@ApiTags('Exercises')
@ApiBearerAuth()
@Controller('exercises')
export class ExerciseController {
  constructor(private readonly service: ExerciseService) {}
  @Get('get-all')
  @Roles('ADMIN', 'COACH', 'STUDENT')
  @ApiOperation({
    summary: 'List exercises',
    description:
      'Returns paginated exercises for authenticated training center users.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  list(@Query() p: PaginationDto) {
    return this.service.list(this.service['prisma'].exercise, {}, p, {
      questions: {
        include: { options: true, blanks: true, matchingPairs: true },
      },
    });
  }
  @Get('get-one/:id')
  @Roles('ADMIN', 'COACH', 'STUDENT')
  @ApiOperation({
    summary: 'Get exercise',
    description:
      'Returns exercise questions and nested options, blanks, and matching pairs.',
  })
  @ApiParam({ name: 'id' })
  get(@Param('id') id: string) {
    return this.service.get(this.service['prisma'].exercise, id, {
      questions: {
        include: {
          options: true,
          blanks: { include: { acceptedAnswers: true } },
          matchingPairs: true,
        },
      },
    });
  }
  @Post('create')
  @Roles('ADMIN', 'COACH')
  @ApiOperation({
    summary: 'Create exercise',
    description: 'Creates an exercise for an admin or coach.',
  })
  create(@Body() d: any, @CurrentUser() u: User) {
    return this.service.exerciseOwner(u).then((coachId) =>
      this.service['prisma'].exercise.create({
        data: { ...d, coachId: coachId ?? d.coachId },
      }),
    );
  }
  @Patch('update/:id')
  @Roles('ADMIN', 'COACH')
  @ApiOperation({
    summary: 'Update exercise',
    description: 'Updates exercise details.',
  })
  @ApiParam({ name: 'id' })
  async update(@Param('id') id: string, @Body() d: any) {
    await this.service.get(this.service['prisma'].exercise, id);
    return this.service['prisma'].exercise.update({ where: { id }, data: d });
  }
  @Delete('delete/:id')
  @Roles('ADMIN', 'COACH')
  @ApiOperation({
    summary: 'Delete exercise',
    description: 'Deletes an exercise and cascading question content.',
  })
  @ApiParam({ name: 'id' })
  async remove(@Param('id') id: string) {
    await this.service.get(this.service['prisma'].exercise, id);
    return this.service['prisma'].exercise.delete({ where: { id } });
  }
  @Post(':id/start')
  @Roles('STUDENT')
  @ApiOperation({
    summary: 'Start exercise attempt',
    description: 'Creates an attempt for the authenticated student.',
  })
  start(@Param('id') id: string, @CurrentUser() u: User) {
    return this.service.start(id, u);
  }
  @Get('my-attempts')
  @Roles('STUDENT')
  @ApiOperation({
    summary: 'List my attempts',
    description: 'Returns paginated attempts for the authenticated student.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  attempts(@CurrentUser() u: User, @Query() p: PaginationDto) {
    return this.service.myAttempts(u, p);
  }
}
