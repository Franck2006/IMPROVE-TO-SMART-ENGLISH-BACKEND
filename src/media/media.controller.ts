import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import type { User } from '../../generated/prisma/client';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CreateMediaDto } from './dto/create-media.dto';
import { UpdateMediaDto } from './dto/update-media.dto';
import { MediaService } from './media.service';

@ApiTags('Media')
@ApiBearerAuth()
@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('create-media')
  @Roles('ADMIN', 'COACH')
  @ApiOperation({
    summary: 'Create media metadata',
    description: 'Registers metadata for an object already uploaded to Supabase Storage. The authenticated user is recorded as uploader.',
  })
  @ApiResponse({ status: 201, description: 'The media metadata was created.' })
  createMedia(@Body() data: CreateMediaDto, @CurrentUser() user: User) {
    return this.mediaService.create(data, user);
  }

  @Get('get-all-media')
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'List media metadata',
    description: 'Returns a paginated list of all media records. This administrative listing may include files linked to private records.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (starts at 1).' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Records per page (1–100).' })
  @ApiResponse({ status: 200, description: 'Paginated media records and pagination metadata.' })
  getAllMedia(@Query() pagination: PaginationDto) {
    return this.mediaService.findAll(pagination);
  }

  @Get('get-media/:id')
  @Roles('ADMIN', 'COACH')
  @ApiOperation({
    summary: 'Get media metadata',
    description: 'Returns one media record to an admin or to the coach who uploaded it.',
  })
  @ApiParam({ name: 'id', description: 'Media record ID.' })
  @ApiResponse({ status: 200, description: 'The requested media record.' })
  @ApiResponse({ status: 403, description: 'The user did not upload this media record.' })
  @ApiResponse({ status: 404, description: 'Media record not found.' })
  getMedia(@Param('id') id: string, @CurrentUser() user: User) {
    return this.mediaService.findOne(id, user);
  }

  @Patch('update-media/:id')
  @Roles('ADMIN', 'COACH')
  @ApiOperation({
    summary: 'Update media metadata',
    description: 'Updates a media record. Coaches can update records they uploaded; admins can update any record.',
  })
  @ApiParam({ name: 'id', description: 'Media record ID.' })
  @ApiResponse({ status: 200, description: 'The updated media record.' })
  @ApiResponse({ status: 403, description: 'The user did not upload this media record.' })
  @ApiResponse({ status: 404, description: 'Media record not found.' })
  updateMedia(@Param('id') id: string, @Body() data: UpdateMediaDto, @CurrentUser() user: User) {
    return this.mediaService.update(id, data, user);
  }

  @Delete('delete-media/:id')
  @Roles('ADMIN', 'COACH')
  @ApiOperation({
    summary: 'Delete media metadata',
    description: 'Deletes the database metadata record. It does not delete the binary object from Supabase Storage.',
  })
  @ApiParam({ name: 'id', description: 'Media record ID.' })
  @ApiResponse({ status: 200, description: 'The deleted media record.' })
  @ApiResponse({ status: 403, description: 'The user did not upload this media record.' })
  @ApiResponse({ status: 404, description: 'Media record not found.' })
  deleteMedia(@Param('id') id: string, @CurrentUser() user: User) {
    return this.mediaService.remove(id, user);
  }
}
