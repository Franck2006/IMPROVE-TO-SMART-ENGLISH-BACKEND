import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { User } from '../../generated/prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { MediaContentDto } from './media-content.dto';
import { MediaContentService } from './media-content.service';
@ApiTags('Media content') @Controller('media-content')
export class MediaContentController {
  constructor(private readonly service: MediaContentService) {}
  @Public() @Get('get-all') @ApiOperation({ summary: 'List published media', description: 'Returns published video and podcast content with pagination.' }) @ApiQuery({ name: 'page', required: false, type: Number }) @ApiQuery({ name: 'limit', required: false, type: Number }) findAll(@Query() p: PaginationDto) { return this.service.findAll(p); }
  @Get('admin-get-all') @ApiBearerAuth() @Roles('ADMIN') @ApiOperation({ summary: 'List all media content', description: 'Returns media content in every status for administrators.' }) @ApiQuery({ name: 'page', required: false, type: Number }) @ApiQuery({ name: 'limit', required: false, type: Number }) findAllAdmin(@Query() p: PaginationDto) { return this.service.findAll(p, true); }
  @Public() @Get('get-one/:id') @ApiOperation({ summary: 'Get published media', description: 'Returns one published video or podcast and linked files.' }) @ApiParam({ name: 'id' }) @ApiResponse({ status: 404, description: 'Published media content not found.' }) findOne(@Param('id') id: string) { return this.service.findOne(id); }
  @Post('submit') @ApiBearerAuth() @Roles('ADMIN', 'COACH') @ApiOperation({ summary: 'Submit media content', description: 'Coaches submit videos or podcasts for admin review; admins may create records directly.' }) @ApiResponse({ status: 201, description: 'Media content submitted.' }) submit(@Body() d: MediaContentDto, @CurrentUser() u: User) { return this.service.submit(d, u); }
  @Patch('update/:id') @ApiBearerAuth() @Roles('ADMIN') @ApiOperation({ summary: 'Update media content', description: 'Updates content details or status.' }) @ApiParam({ name: 'id' }) update(@Param('id') id: string, @Body() d: Partial<MediaContentDto>) { return this.service.update(id, d); }
  @Delete('delete/:id') @ApiBearerAuth() @Roles('ADMIN') @ApiOperation({ summary: 'Delete media content', description: 'Deletes a media content record.' }) @ApiParam({ name: 'id' }) remove(@Param('id') id: string) { return this.service.remove(id); }
}
