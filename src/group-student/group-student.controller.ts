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
import { AddGroupStudentDto } from './group-student.dto';
import { GroupStudentService } from './group-student.service';

@ApiTags('Group students')
@ApiBearerAuth()
@Controller('group-students')
export class GroupStudentController {
  constructor(private readonly service: GroupStudentService) {}

  @Get('get-my-groups')
  @Roles('STUDENT')
  @ApiOperation({
    summary: 'List my groups',
    description: 'Returns active class groups for the authenticated student.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findMyGroups(@CurrentUser() user: User, @Query() pagination: PaginationDto) {
    return this.service.findMyGroups(user, pagination);
  }

  @Get('get-group-students/:groupId')
  @Roles('ADMIN', 'COACH')
  @ApiOperation({
    summary: 'List group students',
    description:
      'Returns active students in a group. Coaches can access only their own groups.',
  })
  @ApiParam({ name: 'groupId', description: 'Class group ID.' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({
    status: 403,
    description: 'The group belongs to another coach.',
  })
  listGroupStudents(
    @Param('groupId') groupId: string,
    @CurrentUser() user: User,
    @Query() pagination: PaginationDto,
  ) {
    return this.service.listGroupStudents(groupId, user, pagination);
  }

  @Post('add-student')
  @Roles('ADMIN', 'COACH')
  @ApiOperation({
    summary: 'Add a student to a group',
    description:
      'Adds or reactivates a student membership. Coaches can manage only their groups.',
  })
  @ApiResponse({ status: 404, description: 'Group or student not found.' })
  @ApiResponse({
    status: 403,
    description: 'The group belongs to another coach.',
  })
  addStudent(@Body() data: AddGroupStudentDto, @CurrentUser() user: User) {
    return this.service.addStudent(data.groupId, data.studentId, user);
  }

  @Patch('remove-student/:groupId/:studentId')
  @Roles('ADMIN', 'COACH')
  @ApiOperation({
    summary: 'Remove a student from a group',
    description:
      'Marks membership inactive and keeps its history. Coaches can manage only their groups.',
  })
  @ApiParam({ name: 'groupId', description: 'Class group ID.' })
  @ApiParam({ name: 'studentId', description: 'Student profile ID.' })
  @ApiResponse({
    status: 403,
    description: 'The group belongs to another coach.',
  })
  @ApiResponse({ status: 404, description: 'Membership not found.' })
  removeStudent(
    @Param('groupId') groupId: string,
    @Param('studentId') studentId: string,
    @CurrentUser() user: User,
  ) {
    return this.service.removeStudent(groupId, studentId, user);
  }
}
