import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CreateTeamMemberDto } from './dto/create-team-member.dto';
import { UpdateTeamMemberDto } from './dto/update-team-member.dto';
import { TeamMemberService } from './team-member.service';

@ApiTags('Team members')
@ApiBearerAuth()
@Roles('ADMIN')
@Controller('team-members')
export class TeamMemberController {
  constructor(private readonly teamMemberService: TeamMemberService) {}

  @Post('create-team-member')
  @ApiOperation({
    summary: 'Create a team member',
    description: 'Creates an organization team member with optional user and photo links.',
  })
  @ApiResponse({ status: 201, description: 'The team member was created.' })
  createTeamMember(@Body() data: CreateTeamMemberDto) {
    return this.teamMemberService.create(data);
  }

  @Get('get-all-team-members')
  @ApiOperation({
    summary: 'List team members',
    description: 'Returns a paginated list of team members, including linked users, organizations, and photos.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (starts at 1).' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Records per page (1–100).' })
  @ApiResponse({ status: 200, description: 'Paginated team members and pagination metadata.' })
  getAllTeamMembers(@Query() pagination: PaginationDto) {
    return this.teamMemberService.findAll(pagination);
  }

  @Get('get-team-member/:id')
  @ApiOperation({
    summary: 'Get a team member',
    description: 'Returns one team member and its linked user, organization, and photo.',
  })
  @ApiParam({ name: 'id', description: 'Team member ID.' })
  @ApiResponse({ status: 200, description: 'The requested team member.' })
  @ApiResponse({ status: 404, description: 'Team member not found.' })
  getTeamMember(@Param('id') id: string) {
    return this.teamMemberService.findOne(id);
  }

  @Patch('update-team-member/:id')
  @ApiOperation({
    summary: 'Update a team member',
    description: 'Updates fields or linked records on an existing team member.',
  })
  @ApiParam({ name: 'id', description: 'Team member ID.' })
  @ApiResponse({ status: 200, description: 'The updated team member.' })
  @ApiResponse({ status: 404, description: 'Team member not found.' })
  updateTeamMember(@Param('id') id: string, @Body() data: UpdateTeamMemberDto) {
    return this.teamMemberService.update(id, data);
  }

  @Delete('delete-team-member/:id')
  @ApiOperation({
    summary: 'Delete a team member',
    description: 'Deletes a team member by its ID.',
  })
  @ApiParam({ name: 'id', description: 'Team member ID.' })
  @ApiResponse({ status: 200, description: 'The deleted team member.' })
  @ApiResponse({ status: 404, description: 'Team member not found.' })
  deleteTeamMember(@Param('id') id: string) {
    return this.teamMemberService.remove(id);
  }
}
