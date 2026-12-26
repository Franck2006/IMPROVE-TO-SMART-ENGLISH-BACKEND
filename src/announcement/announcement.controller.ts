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
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { AnnouncementDto } from './announcement.dto';
import { AnnouncementService } from './announcement.service';

@ApiTags('Announcements')
@Controller('announcements')
export class AnnouncementController {
  constructor(private readonly service: AnnouncementService) {}

  @Public()
  @Get('get-all-published')
  @ApiOperation({
    summary: 'List published announcements',
    description:
      'Returns announcements that have started and have not expired, with pagination.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: 'Paginated published announcements.',
  })
  findPublished(@Query() pagination: PaginationDto) {
    return this.service.findPublished(pagination);
  }

  @Public()
  @Get('get-published/:id')
  @ApiOperation({
    summary: 'Get a published announcement',
    description:
      'Returns an announcement only while it is within its publication window.',
  })
  @ApiParam({ name: 'id', description: 'Announcement ID.' })
  @ApiResponse({
    status: 404,
    description: 'Published announcement not found.',
  })
  getPublished(@Param('id') id: string) {
    return this.service.findOne(id, true);
  }

  @Get('admin-get-all')
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'List all announcements',
    description: 'Returns announcements in every publication state for admins.',
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  findAll(@Query() pagination: PaginationDto) {
    return this.service.findAll(pagination);
  }

  @Get('admin-get-one/:id')
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Get an announcement',
    description:
      'Returns an announcement, including unpublished announcements.',
  })
  @ApiParam({ name: 'id', description: 'Announcement ID.' })
  @ApiResponse({ status: 404, description: 'Announcement not found.' })
  getOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post('create-announcement')
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Create announcement',
    description: 'Creates an announcement owned by the authenticated admin.',
  })
  @ApiResponse({ status: 201, description: 'Announcement created.' })
  create(@Body() data: AnnouncementDto, @CurrentUser() user: User) {
    return this.service.create(data, user);
  }

  @Patch('update-announcement/:id')
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Update announcement',
    description: 'Updates announcement content or publication dates.',
  })
  @ApiParam({ name: 'id', description: 'Announcement ID.' })
  @ApiResponse({ status: 404, description: 'Announcement not found.' })
  update(@Param('id') id: string, @Body() data: Partial<AnnouncementDto>) {
    return this.service.update(id, data);
  }

  @Delete('delete-announcement/:id')
  @ApiBearerAuth()
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Delete announcement',
    description: 'Deletes an announcement.',
  })
  @ApiParam({ name: 'id', description: 'Announcement ID.' })
  @ApiResponse({ status: 404, description: 'Announcement not found.' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
