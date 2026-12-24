import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { User } from '../../generated/prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CreateEmailCampaignDto } from './dto/create-email-campaign.dto';
import { UpdateEmailCampaignDto } from './dto/update-email-campaign.dto';
import { EmailCampaignService } from './email-campaign.service';

@ApiTags('Email campaigns') @ApiBearerAuth() @Roles('ADMIN') @Controller('email-campaigns')
export class EmailCampaignController {
  constructor(private readonly service: EmailCampaignService) {}
  @Post('create-email-campaign') @ApiOperation({ summary: 'Create an email campaign', description: 'Creates a draft email campaign owned by the authenticated admin.' }) @ApiResponse({ status: 201, description: 'Campaign created.' })
  create(@Body() data: CreateEmailCampaignDto, @CurrentUser() user: User) { return this.service.create(data, user); }
  @Get('get-all-email-campaigns') @ApiOperation({ summary: 'List email campaigns', description: 'Returns campaigns and their recipient and approval records with pagination.' }) @ApiQuery({ name: 'page', required: false, type: Number }) @ApiQuery({ name: 'limit', required: false, type: Number }) @ApiResponse({ status: 200, description: 'Paginated email campaigns.' })
  findAll(@Query() pagination: PaginationDto) { return this.service.findAll(pagination); }
  @Get('get-email-campaign/:id') @ApiOperation({ summary: 'Get an email campaign', description: 'Returns one campaign with recipients and approval history.' }) @ApiParam({ name: 'id' }) @ApiResponse({ status: 404, description: 'Campaign not found.' })
  findOne(@Param('id') id: string) { return this.service.findOne(id); }
  @Patch('update-email-campaign/:id') @ApiOperation({ summary: 'Update an email campaign', description: 'Updates the content of a campaign.' }) @ApiParam({ name: 'id' }) @ApiResponse({ status: 404, description: 'Campaign not found.' })
  update(@Param('id') id: string, @Body() data: UpdateEmailCampaignDto) { return this.service.update(id, data); }
  @Delete('delete-email-campaign/:id') @ApiOperation({ summary: 'Delete an email campaign', description: 'Deletes a campaign and its associated recipients and approval records.' }) @ApiParam({ name: 'id' }) @ApiResponse({ status: 404, description: 'Campaign not found.' })
  remove(@Param('id') id: string) { return this.service.remove(id); }
}
