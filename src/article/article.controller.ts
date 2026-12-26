import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { ArticleDto } from './article.dto';
import { ArticleService } from './article.service';
@ApiTags('Articles') @Controller('articles')
export class ArticleController {
  constructor(private readonly service: ArticleService) {}
  @Public() @Get('get-all') @ApiOperation({ summary: 'List published articles', description: 'Returns published learning articles with pagination.' }) @ApiQuery({ name: 'page', required: false, type: Number }) @ApiQuery({ name: 'limit', required: false, type: Number }) findAll(@Query() p: PaginationDto) { return this.service.findAll(p); }
  @Get('admin-get-all') @ApiBearerAuth() @Roles('ADMIN') @ApiOperation({ summary: 'List all articles', description: 'Returns articles in all statuses for administrators.' }) @ApiQuery({ name: 'page', required: false, type: Number }) @ApiQuery({ name: 'limit', required: false, type: Number }) findAllAdmin(@Query() p: PaginationDto) { return this.service.findAll(p, true); }
  @Public() @Get('get-article/:id') @ApiOperation({ summary: 'Get a published article', description: 'Returns a published article with category and cover image.' }) @ApiParam({ name: 'id' }) @ApiResponse({ status: 404, description: 'Published article not found.' }) findOne(@Param('id') id: string) { return this.service.findOne(id); }
  @Post('create') @ApiBearerAuth() @Roles('ADMIN') @ApiOperation({ summary: 'Create article', description: 'Creates an article, defaulting to draft.' }) @ApiResponse({ status: 201, description: 'Article created.' }) create(@Body() d: ArticleDto) { return this.service.create(d); }
  @Patch('update/:id') @ApiBearerAuth() @Roles('ADMIN') @ApiOperation({ summary: 'Update article', description: 'Updates article content or status.' }) @ApiParam({ name: 'id' }) update(@Param('id') id: string, @Body() d: Partial<ArticleDto>) { return this.service.update(id, d); }
  @Delete('delete/:id') @ApiBearerAuth() @Roles('ADMIN') @ApiOperation({ summary: 'Delete article', description: 'Deletes an article.' }) @ApiParam({ name: 'id' }) remove(@Param('id') id: string) { return this.service.remove(id); }
}
