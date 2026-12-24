import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { CurrentAccessToken } from '../auth/decorators/current-access-token.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import type { User } from '../../generated/prisma/client';
import { PaginationDto } from '../common/dto/pagination.dto';
import { UploadMediaDto } from './dto/upload-media.dto';
import { UpdateMediaDto } from './dto/update-media.dto';
import { MediaService } from './media.service';

@ApiTags('Media')
@ApiBearerAuth()
@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  @Post('upload-media')
  @Roles('ADMIN', 'COACH')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 50 * 1024 * 1024 } }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file', 'type'],
      properties: {
        file: { type: 'string', format: 'binary' },
        type: { type: 'string', enum: ['IMAGE', 'AUDIO', 'VIDEO', 'DOCUMENT', 'OTHER'] },
      },
    },
  })
  @ApiOperation({
    summary: 'Upload a media file',
    description: 'Uploads a file (up to 50 MB) to the configured Supabase Storage bucket and creates its Prisma metadata record. Coaches and admins can upload.',
  })
  @ApiResponse({ status: 201, description: 'The file was uploaded and its media record was created.' })
  uploadMedia(
    @UploadedFile() file: { originalname: string; mimetype: string; size: number; buffer: Buffer },
    @Body() data: UploadMediaDto,
    @CurrentUser() user: User,
    @CurrentAccessToken() accessToken: string,
  ) {
    return this.mediaService.upload(file, data.type, user, accessToken);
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
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 50 * 1024 * 1024 } }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: {
        file: { type: 'string', format: 'binary' },
        type: { type: 'string', enum: ['IMAGE', 'AUDIO', 'VIDEO', 'DOCUMENT', 'OTHER'] },
      },
    },
  })
  @ApiOperation({
    summary: 'Replace a media file',
    description: 'Uploads the replacement file to Supabase Storage, updates the Prisma record, then removes the previous object. Coaches can replace their own uploads; admins can replace any media.',
  })
  @ApiParam({ name: 'id', description: 'Media record ID.' })
  @ApiResponse({ status: 200, description: 'The updated media record.' })
  @ApiResponse({ status: 403, description: 'The user did not upload this media record.' })
  @ApiResponse({ status: 404, description: 'Media record not found.' })
  updateMedia(
    @Param('id') id: string,
    @UploadedFile() file: { originalname: string; mimetype: string; size: number; buffer: Buffer },
    @Body() data: UpdateMediaDto,
    @CurrentUser() user: User,
    @CurrentAccessToken() accessToken: string,
  ) {
    return this.mediaService.update(id, file, data, user, accessToken);
  }

  @Delete('delete-media/:id')
  @Roles('ADMIN', 'COACH')
  @ApiOperation({
    summary: 'Delete media metadata',
    description: 'Deletes both the Supabase Storage object and its Prisma metadata. Coaches can delete their own uploads; admins can delete any media.',
  })
  @ApiParam({ name: 'id', description: 'Media record ID.' })
  @ApiResponse({ status: 200, description: 'The deleted media record.' })
  @ApiResponse({ status: 403, description: 'The user did not upload this media record.' })
  @ApiResponse({ status: 404, description: 'Media record not found.' })
  deleteMedia(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @CurrentAccessToken() accessToken: string,
  ) {
    return this.mediaService.remove(id, user, accessToken);
  }
}
