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
import { Roles } from '../auth/decorators/roles.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { NotificationService } from './notification.service';

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post('create-notification')
  @Roles('ADMIN')
  @ApiOperation({
    summary: 'Create a notification',
    description:
      'Creates a notification for a user. Only admins can create notifications through this route.',
  })
  @ApiResponse({ status: 201, description: 'Notification created.' })
  create(@Body() data: CreateNotificationDto) {
    return this.notificationService.create(data);
  }

  @Get('get-all-notifications')
  @ApiOperation({
    summary: 'List my notifications',
    description:
      'Returns the authenticated user’s notifications and unread count with pagination.',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Page number (starts at 1).',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Records per page (1–100).',
  })
  @ApiResponse({
    status: 200,
    description: 'Paginated notifications with unread count.',
  })
  findAll(@CurrentUser() user: User, @Query() pagination: PaginationDto) {
    return this.notificationService.findAll(user.id, pagination);
  }

  @Get('get-notification/:id')
  @ApiOperation({
    summary: 'Get a notification',
    description:
      'Returns one notification owned by the authenticated user. Admins can inspect any notification.',
  })
  @ApiParam({ name: 'id', description: 'Notification ID.' })
  @ApiResponse({ status: 404, description: 'Notification not found.' })
  @ApiResponse({
    status: 403,
    description: 'Notification belongs to another user.',
  })
  findOne(@Param('id') id: string, @CurrentUser() user: User) {
    return this.notificationService.findOne(id, user);
  }

  @Patch('mark-read/:id')
  @ApiOperation({
    summary: 'Mark a notification read',
    description:
      'Marks an owned notification as read and records the read time.',
  })
  @ApiParam({ name: 'id', description: 'Notification ID.' })
  @ApiResponse({ status: 404, description: 'Notification not found.' })
  markRead(@Param('id') id: string, @CurrentUser() user: User) {
    return this.notificationService.markRead(id, user);
  }

  @Patch('mark-unread/:id')
  @ApiOperation({
    summary: 'Mark a notification unread',
    description:
      'Marks an owned notification as unread and clears its read time.',
  })
  @ApiParam({ name: 'id', description: 'Notification ID.' })
  @ApiResponse({ status: 404, description: 'Notification not found.' })
  markUnread(@Param('id') id: string, @CurrentUser() user: User) {
    return this.notificationService.markUnread(id, user);
  }

  @Delete('delete-notification/:id')
  @ApiOperation({
    summary: 'Delete a notification',
    description: 'Deletes an owned notification.',
  })
  @ApiParam({ name: 'id', description: 'Notification ID.' })
  @ApiResponse({ status: 404, description: 'Notification not found.' })
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.notificationService.remove(id, user);
  }
}
