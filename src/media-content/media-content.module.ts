import { Module } from '@nestjs/common';
import { MediaContentController } from './media-content.controller';
import { MediaContentService } from './media-content.service';
@Module({ controllers: [MediaContentController], providers: [MediaContentService] })
export class MediaContentModule {}
