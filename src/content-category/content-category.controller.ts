import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { ContentCategoryDto } from './content-category.dto';
import { ContentCategoryService } from './content-category.service';
@ApiTags('Content categories') @Controller('content-categories')
export class ContentCategoryController {
  constructor(private readonly service: ContentCategoryService) {}
  @Public() @Get('get-all') @ApiOperation({ summary: 'List content categories', description: 'Returns paginated learning content categories.' }) @ApiQuery({ name: 'page', required: false, type: Number }) @ApiQuery({ name: 'limit', required: false, type: Number }) findAll(@Query() p: PaginationDto) { return this.service.findAll(p); }
  @Post('create') @ApiBearerAuth() @Roles('ADMIN') @ApiOperation({ summary: 'Create content category', description: 'Creates a learning content category. Admin only.' }) @ApiResponse({ status: 201, description: 'Category created.' }) create(@Body() d: ContentCategoryDto) { return this.service.create(d); }
  @Patch('update/:id') @ApiBearerAuth() @Roles('ADMIN') @ApiOperation({ summary: 'Update content category', description: 'Updates a learning content category.' }) @ApiParam({ name: 'id' }) update(@Param('id') id: string, @Body() d: Partial<ContentCategoryDto>) { return this.service.update(id, d); }
  @Delete('delete/:id') @ApiBearerAuth() @Roles('ADMIN') @ApiOperation({ summary: 'Delete content category', description: 'Deletes a category; related content becomes uncategorized.' }) @ApiParam({ name: 'id' }) @ApiResponse({ status: 404, description: 'Category not found.' }) remove(@Param('id') id: string) { return this.service.remove(id); }
}
