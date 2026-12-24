import {
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { User } from '../../generated/prisma/client';
import { CurrentAccessToken } from '../auth/decorators/current-access-token.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { MediaService } from '../media/media.service';
import { PrismaService } from '../prisma/prisma.service';
import { UserAvatarService } from './user-avatar.service';

@ApiTags('User avatar')
@ApiBearerAuth()
@Controller('user-avatar')
export class UserAvatarController {
  constructor(private readonly userAvatarService: UserAvatarService) {}

  @Get('me')
  @ApiOperation({ summary: 'Get my avatar', description: 'Returns the authenticated user and their current avatar metadata.' })
  @ApiResponse({ status: 200, description: 'The current avatar, or null when no avatar is set.' })
  getMyAvatar(@CurrentUser() user: User) {
    return this.userAvatarService.getForUser(user.id);
  }

  @Patch('me')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024 } }))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload or replace my avatar', description: 'Uploads an image to Supabase Storage, sets it as the authenticated user avatar, and removes the previous avatar file.' })
  @ApiResponse({ status: 200, description: 'The new avatar metadata.' })
  @ApiResponse({ status: 400, description: 'A valid image file is required.' })
  uploadMyAvatar(
    @UploadedFile() file: { originalname: string; mimetype: string; size: number; buffer: Buffer },
    @CurrentUser() user: User,
    @CurrentAccessToken() accessToken: string,
  ) {
    return this.userAvatarService.replace(user, file, accessToken);
  }

  @Delete('me')
  @ApiOperation({ summary: 'Delete my avatar', description: 'Clears the authenticated user avatar and removes its file from Supabase Storage.' })
  @ApiResponse({ status: 200, description: 'The avatar was deleted.' })
  @ApiResponse({ status: 404, description: 'No avatar is set.' })
  deleteMyAvatar(@CurrentUser() user: User, @CurrentAccessToken() accessToken: string) {
    return this.userAvatarService.remove(user, accessToken);
  }
}
