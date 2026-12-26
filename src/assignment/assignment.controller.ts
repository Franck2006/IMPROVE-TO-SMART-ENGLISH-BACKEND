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
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { User } from '../../generated/prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CreateAssignmentDto } from './dto/assignment.dto';
import { AssignmentService } from './assignment.service';
@ApiTags('Assignments')
@ApiBearerAuth()
@Roles('ADMIN', 'COACH')
@Controller('assignments')
export class AssignmentController {
  constructor(private readonly service: AssignmentService) {}

  @Post('create-assignment')
  @ApiOperation({
    summary: 'Create an assignment',
    description: 'Creates an assignment owned by the authenticated coach.',
  })
  @ApiResponse({ status: 201, description: 'Assignment created.' })
  create(@Body() body: CreateAssignmentDto, @CurrentUser() user: User) {
    return this.service.create(body, user);
  }
  @Get('get-all-assignments')
  @ApiOperation({
    summary: 'List assignments',
    description: 'Returns paginated assignments.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findAll(@Query() page: PaginationDto) {
    return this.service.findAll(page);
  }

  @Get('get-assignment/:id')
  @ApiOperation({
    summary: 'Get an assignment',
    description:
      'Returns assignment details, targets, groups, and submissions.',
  })
  @ApiParam({ name: 'id' })
  @ApiResponse({ status: 404, description: 'Assignment not found.' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch('update-assignment/:id')
  @ApiOperation({
    summary: 'Update an assignment',
    description: 'Updates assignment details.',
  })
  @ApiParam({ name: 'id' })
  update(@Param('id') id: string, @Body() body: Partial<CreateAssignmentDto>) {
    return this.service.update(id, body);
  }

  @Delete('delete-assignment/:id')
  @ApiOperation({
    summary: 'Delete an assignment',
    description: 'Deletes an assignment and its target/group links.',
  })
  @ApiParam({ name: 'id' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
