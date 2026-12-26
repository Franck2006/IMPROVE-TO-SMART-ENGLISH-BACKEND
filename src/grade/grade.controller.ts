import {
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
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { User } from '../../generated/prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { GradeDto, UpdateGradeDto } from './grade.dto';
import { GradeService } from './grade.service';
@ApiTags('Grades')
@ApiBearerAuth()
@Roles('ADMIN', 'COACH', 'STUDENT')
@Controller('grades')
export class GradeController {
  constructor(private readonly service: GradeService) {}
  @Get('get-all')
  @ApiOperation({
    summary: 'List grades',
    description:
      'Students see their own grades, coaches see grades for assigned students, and admins see all grades.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  list(@CurrentUser() u: User, @Query() p: PaginationDto) {
    return this.service.findAll(u, p);
  }
  @Get('get-one/:id')
  @ApiOperation({
    summary: 'Get grade',
    description:
      'Returns a grade if the authenticated user is allowed to view that student.',
  })
  @ApiParam({ name: 'id' })
  @ApiResponse({
    status: 403,
    description: 'Not permitted to view this grade.',
  })
  findOne(@Param('id') id: string, @CurrentUser() u: User) {
    return this.service.findOne(id, u);
  }
  @Post('create')
  @Roles('ADMIN', 'COACH')
  @ApiOperation({
    summary: 'Grade a submission',
    description:
      'Creates a grade for a submission and marks it graded. Coaches can grade assigned students only.',
  })
  @ApiResponse({ status: 404, description: 'Submission not found.' })
  create(@Body() d: GradeDto, @CurrentUser() u: User) {
    return this.service.create(d, u);
  }
  @Patch('update/:id')
  @Roles('ADMIN', 'COACH')
  @ApiOperation({
    summary: 'Revise a grade',
    description:
      'Updates a grade and creates an immutable grade revision record.',
  })
  @ApiParam({ name: 'id' })
  update(
    @Param('id') id: string,
    @Body() d: UpdateGradeDto,
    @CurrentUser() u: User,
  ) {
    return this.service.update(id, d, u);
  }
}
