import { Controller, Delete, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { User } from '../../generated/prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { PaginationDto } from '../common/dto/pagination.dto';
import { MediaLikeService } from './media-like.service';

@ApiTags('Media likes')
@ApiBearerAuth()
@Controller('media-likes')
export class MediaLikeController {
  constructor(private readonly service: MediaLikeService) {}

  @Get('get-my-media-likes')
  @ApiOperation({ summary: 'List my media likes', description: 'Returns the authenticated user’s liked media content with pagination.' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiResponse({ status: 200, description: 'Paginated media likes belonging to the authenticated user.' })
  findMine(@CurrentUser() user: User, @Query() pagination: PaginationDto) { return this.service.findMine(user.id, pagination); }

  @Post('like/:mediaContentId')
  @ApiOperation({ summary: 'Like media content', description: 'Adds a like for the authenticated user. Sign-in is required.' })
  @ApiParam({ name: 'mediaContentId', description: 'Media content ID.' })
  @ApiResponse({ status: 404, description: 'Media content not found.' })
  like(@Param('mediaContentId') id: string, @CurrentUser() user: User) { return this.service.like(id, user.id); }

  @Delete('unlike/:mediaContentId')
  @ApiOperation({ summary: 'Unlike media content', description: 'Removes the authenticated user’s like from media content.' })
  @ApiParam({ name: 'mediaContentId', description: 'Media content ID.' })
  @ApiResponse({ status: 404, description: 'Like not found.' })
  unlike(@Param('mediaContentId') id: string, @CurrentUser() user: User) { return this.service.unlike(id, user.id); }
}
