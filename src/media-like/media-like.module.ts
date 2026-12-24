import { Module } from '@nestjs/common';
import { MediaLikeController } from './media-like.controller';
import { MediaLikeService } from './media-like.service';

@Module({ controllers: [MediaLikeController], providers: [MediaLikeService] })
export class MediaLikeModule {}
