import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { User } from '../../generated/prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CreateEmailApprovalDto } from './dto/create-email-approval.dto';
import { EmailApprovalService } from './email-approval.service';

@ApiTags('Email approvals') @ApiBearerAuth() @Roles('ADMIN') @Controller('email-approvals')
export class EmailApprovalController {
  constructor(private readonly service: EmailApprovalService) {}
  @Get('get-all-email-approvals') @ApiOperation({ summary: 'List email approvals', description: 'Returns paginated email approval history. Only admins can review email campaigns.' }) @ApiQuery({ name: 'page', required: false, type: Number }) @ApiQuery({ name: 'limit', required: false, type: Number }) @ApiResponse({ status: 200, description: 'Paginated approval history.' })
  findAll(@Query() pagination: PaginationDto) { return this.service.findAll(pagination); }
  @Get('get-email-approval/:id') @ApiOperation({ summary: 'Get an email approval', description: 'Returns one approval decision with campaign and reviewer information.' }) @ApiParam({ name: 'id' }) @ApiResponse({ status: 404, description: 'Approval record not found.' })
  findOne(@Param('id') id: string) { return this.service.findOne(id); }
  @Post('review-email-campaign') @ApiOperation({ summary: 'Review an email campaign', description: 'Records an admin approval decision and updates campaign approval status. This does not send campaign emails.' }) @ApiResponse({ status: 201, description: 'Approval decision recorded.' }) @ApiResponse({ status: 404, description: 'Campaign not found.' })
  review(@Body() data: CreateEmailApprovalDto, @CurrentUser() user: User) { return this.service.review(data, user); }
}
