import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CreateEmailRecipientDto } from './dto/create-email-recipient.dto';
import { UpdateEmailRecipientDto } from './dto/update-email-recipient.dto';
import { EmailRecipientService } from './email-recipient.service';

@ApiTags('Email recipients') @ApiBearerAuth() @Roles('ADMIN') @Controller('email-recipients')
export class EmailRecipientController {
  constructor(private readonly service: EmailRecipientService) {}
  @Post('create-email-recipient') @ApiOperation({ summary: 'Add an email recipient', description: 'Adds an email address to an existing campaign.' }) @ApiResponse({ status: 201, description: 'Recipient added.' }) @ApiResponse({ status: 404, description: 'Campaign not found.' })
  create(@Body() data: CreateEmailRecipientDto) { return this.service.create(data); }
  @Get('get-all-email-recipients/:campaignId') @ApiOperation({ summary: 'List campaign recipients', description: 'Returns paginated recipients for a campaign.' }) @ApiParam({ name: 'campaignId' }) @ApiQuery({ name: 'page', required: false, type: Number }) @ApiQuery({ name: 'limit', required: false, type: Number }) @ApiResponse({ status: 404, description: 'Campaign not found.' })
  findAll(@Param('campaignId') campaignId: string, @Query() pagination: PaginationDto) { return this.service.findAll(campaignId, pagination); }
  @Get('get-email-recipient/:id') @ApiOperation({ summary: 'Get an email recipient', description: 'Returns one campaign recipient and campaign details.' }) @ApiParam({ name: 'id' }) @ApiResponse({ status: 404, description: 'Recipient not found.' })
  findOne(@Param('id') id: string) { return this.service.findOne(id); }
  @Patch('update-email-recipient/:id') @ApiOperation({ summary: 'Update recipient status', description: 'Updates delivery status tracking for a campaign recipient.' }) @ApiParam({ name: 'id' }) @ApiResponse({ status: 404, description: 'Recipient not found.' })
  update(@Param('id') id: string, @Body() data: UpdateEmailRecipientDto) { return this.service.update(id, data); }
  @Delete('delete-email-recipient/:id') @ApiOperation({ summary: 'Remove an email recipient', description: 'Removes an address from its campaign.' }) @ApiParam({ name: 'id' }) @ApiResponse({ status: 404, description: 'Recipient not found.' })
  remove(@Param('id') id: string) { return this.service.remove(id); }
}
