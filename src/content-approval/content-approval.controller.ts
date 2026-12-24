import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { User } from '../../generated/prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { ContentApprovalService } from './content-approval.service';
import { CreateContentApprovalDto } from './dto/create-content-approval.dto';

@ApiTags('Content approvals')
@ApiBearerAuth()
@Roles('ADMIN')
@Controller('content-approvals')
export class ContentApprovalController {
  constructor(private readonly service: ContentApprovalService) {}

  @Get('get-all-content-approvals')
  @ApiOperation({ summary: 'List content approvals', description: 'Returns a paginated review history. Approval records are visible to admins.' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Paginated approval records.' })
  findAll(@Query() pagination: PaginationDto) { return this.service.findAll(pagination); }

  @Get('get-content-approval/:id')
  @ApiOperation({ summary: 'Get a content approval', description: 'Returns one approval decision and its reviewer and media content.' })
  @ApiParam({ name: 'id', description: 'Approval record ID.' })
  @ApiResponse({ status: 404, description: 'Approval record not found.' })
  findOne(@Param('id') id: string) { return this.service.findOne(id); }

  @Post('review-content')
  @ApiOperation({ summary: 'Review media content', description: 'Records an admin approval decision and updates the media content status. Each review is retained in the approval history.' })
  @ApiResponse({ status: 201, description: 'The approval decision was recorded.' })
  review(@Body() data: CreateContentApprovalDto, @CurrentUser() user: User) { return this.service.create(data, user); }
}
