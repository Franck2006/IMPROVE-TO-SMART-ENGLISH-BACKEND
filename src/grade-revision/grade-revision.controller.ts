import { Controller, Get, Param, Query } from '@nestjs/common';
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
import { GradeRevisionService } from './grade-revision.service';
@ApiTags('Grade revisions')
@ApiBearerAuth()
@Roles('ADMIN', 'COACH', 'STUDENT')
@Controller('grade-revisions')
export class GradeRevisionController {
  constructor(private readonly service: GradeRevisionService) {}
  @Get('get-all')
  @ApiOperation({
    summary: 'List grade revisions',
    description:
      'Students see their own grade history; coaches see assigned students; admins see all revisions.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  list(@CurrentUser() u: User, @Query() p: PaginationDto) {
    return this.service.findAll(u, p);
  }
  @Get('get-one/:id')
  @ApiOperation({
    summary: 'Get grade revision',
    description:
      'Returns one grade revision when the user can view the related student grade.',
  })
  @ApiParam({ name: 'id' })
  @ApiResponse({ status: 404, description: 'Revision not found.' })
  @ApiResponse({
    status: 403,
    description: 'Not permitted to view this revision.',
  })
  get(@Param('id') id: string, @CurrentUser() u: User) {
    return this.service.findOne(id, u);
  }
}
